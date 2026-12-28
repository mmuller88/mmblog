#!/usr/bin/env node
/**
 * Generates audio.mp3 + audio-timing.json for posts with frontmatter `audio: "audio.mp3"`.
 * Hash is provider + voice + paragraphs. Local audio.hash, then S3 (AUDIO_CACHE_BUCKET), then TTS.
 * A cache hit needs no TTS credentials. A miss without credentials warns and skips that post.
 * On ElevenLabs quota, reuse the previous MP3 for that post. If none exists, skip the post.
 */

const fs = require("fs")
const path = require("path")
const matter = require("gray-matter")
const { extractAudioBlocks } = require("./audio-blocks")
const { PIPELINE_VERSION, audioHash, createS3Cache } = require("./audio-cache")

function isQuotaExceeded(err) {
  return [err?.message, err?.stderr, err?.stdout, err]
    .map((part) => String(part || ""))
    .some((text) => text.includes("quota_exceeded"))
}

const ROOT = path.join(__dirname, "..")
const CONTENT = path.join(ROOT, "content")
const HASH_NAME = "audio.hash"

function providerFor(fm) {
  const name = (fm && fm.audioProvider) || "google"
  if (name === "google") return require("./tts/google")
  if (name === "elevenlabs") return require("./tts/elevenlabs")
  throw new Error(`unknown audioProvider: ${name}`)
}

function postProvider(postDir) {
  const indexMd = path.join(postDir, "index.md")
  if (!fs.existsSync(indexMd)) return null
  const fm = matter(fs.readFileSync(indexMd, "utf8")).data
  if (!fm.audio || fm.audio !== "audio.mp3") return null
  return providerFor(fm)
}

function listPostDirs() {
  if (!fs.existsSync(CONTENT)) return []
  return fs
    .readdirSync(CONTENT, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => path.join(CONTENT, d.name))
}

function ensureAudioTimingFrontmatter(raw) {
  if (/^audioTiming:/m.test(raw)) return raw
  const updated = raw.replace(
    /^(\s*audio:\s*["']?audio\.mp3["']?\s*)$/m,
    '$1\naudioTiming: "audio-timing.json"'
  )
  return updated === raw ? raw : updated
}

function localHashMatches(postDir, hash) {
  const hashPath = path.join(postDir, HASH_NAME)
  const mp3Path = path.join(postDir, "audio.mp3")
  const timingPath = path.join(postDir, "audio-timing.json")
  if (!fs.existsSync(hashPath) || !fs.existsSync(mp3Path) || !fs.existsSync(timingPath)) {
    return false
  }
  return fs.readFileSync(hashPath, "utf8").trim() === hash
}

function writeAudio(postDir, hash, mp3, timing) {
  fs.writeFileSync(path.join(postDir, "audio.mp3"), mp3)
  fs.writeFileSync(path.join(postDir, "audio-timing.json"), JSON.stringify(timing))
  if (hash) fs.writeFileSync(path.join(postDir, HASH_NAME), `${hash}\n`)
}

function localAudio(postDir) {
  const mp3Path = path.join(postDir, "audio.mp3")
  const timingPath = path.join(postDir, "audio-timing.json")
  if (!fs.existsSync(mp3Path) || !fs.existsSync(timingPath)) return null
  return {
    mp3: fs.readFileSync(mp3Path),
    timing: JSON.parse(fs.readFileSync(timingPath, "utf8")),
  }
}

async function previousAudio(postDir, folder, cache) {
  const local = localAudio(postDir)
  if (local) return local
  if (cache && typeof cache.latest === "function") return cache.latest(folder)
  return null
}

async function processPost(postDir, { provider, cache, force }) {
  const indexMd = path.join(postDir, "index.md")
  if (!fs.existsSync(indexMd)) return { skipped: true, reason: "no index.md" }

  const raw = fs.readFileSync(indexMd, "utf8")
  const { data: fm, content: body } = matter(raw)
  if (!fm.audio || fm.audio !== "audio.mp3") {
    return { skipped: true, reason: "no audio frontmatter" }
  }

  const paragraphs = extractAudioBlocks(body)
  if (!paragraphs.length) {
    console.warn(`[generate-audio] empty text after strip: ${postDir}`)
    return { skipped: true, reason: "empty" }
  }

  const folder = path.basename(postDir)
  const voice = provider.voiceFor(fm.tags)
  const hash = audioHash({ provider: provider.id, voice, paragraphs })
  const rel = path.relative(ROOT, path.join(postDir, "audio.mp3"))

  if (!force && localHashMatches(postDir, hash)) {
    console.log(`[generate-audio] skip local: ${rel}`)
    return { skipped: true, reason: "local" }
  }

  if (!force && cache) {
    const hit = await cache.get(folder, hash)
    if (hit) {
      writeAudio(postDir, hash, hit.mp3, hit.timing)
      const updatedMd = ensureAudioTimingFrontmatter(raw)
      if (updatedMd !== raw) fs.writeFileSync(indexMd, updatedMd)
      console.log(`[generate-audio] cache hit: ${rel}`)
      return { ok: true, cached: true }
    }
  }

  if (!provider.isConfigured()) {
    console.warn(`[generate-audio] skip no credentials: ${rel}`)
    return { skipped: true, reason: "no credentials" }
  }

  console.log(
    `[generate-audio] ${folder} — ${paragraphs.length} paragraphs, ${voice.name || voice}`
  )
  const synthOpts =
    provider.id === "elevenlabs"
      ? {
          partialFile: path.join(postDir, "audio.elevenlabs-partial.json"),
          contentHash: hash,
        }
      : {}
  let mp3
  let timing
  try {
    ;({ mp3, timing } = await provider.synthesize(paragraphs, voice, synthOpts))
  } catch (err) {
    if (isQuotaExceeded(err)) {
      let reused = null
      if (cache && PIPELINE_VERSION > 1) {
        const legacyHash = audioHash({
          provider: provider.id,
          voice,
          paragraphs,
          pipelineVersion: PIPELINE_VERSION - 1,
        })
        reused = await cache.get(folder, legacyHash)
      }
      if (!reused) reused = await previousAudio(postDir, folder, cache)
      if (reused) {
        console.warn(`[generate-audio] quota exceeded, reusing previous audio: ${rel}`)
        writeAudio(postDir, null, reused.mp3, reused.timing)
        return { ok: true, reused: true }
      }
      console.warn(`[generate-audio] quota exceeded, skip no previous audio: ${rel}`)
      return { skipped: true, reason: "quota" }
    }
    throw err
  }
  if (cache) await cache.put(folder, hash, { mp3, timing })
  writeAudio(postDir, hash, mp3, timing)

  const updatedMd = ensureAudioTimingFrontmatter(raw)
  if (updatedMd !== raw) {
    fs.writeFileSync(indexMd, updatedMd)
    console.log(`[generate-audio] added audioTiming to ${path.relative(ROOT, indexMd)}`)
  }

  console.log(`[generate-audio] wrote ${rel} + audio-timing.json`)
  return { ok: true }
}

async function main() {
  const args = process.argv.slice(2)
  const force = args.includes("--force")
  const targets = args.filter((a) => !a.startsWith("--"))
  const provider = require("./tts/google")
  const bucket = process.env.AUDIO_CACHE_BUCKET
  const cache = bucket ? createS3Cache(bucket) : null

  const dirs = targets.length
    ? targets.map((t) => path.resolve(ROOT, t))
    : listPostDirs()

  const jobs = []
  for (const dir of dirs) {
    if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
      console.warn(`[generate-audio] not a directory: ${dir}`)
      continue
    }
    jobs.push({ dir, provider: postProvider(dir) || provider })
  }

  if (!cache && jobs.length && jobs.every((job) => !job.provider.isConfigured())) {
    console.warn(
      "[generate-audio] Skip: no TTS credentials and no AUDIO_CACHE_BUCKET"
    )
    process.exit(0)
  }

  let generated = 0
  let hits = 0
  let failed = 0
  for (const { dir, provider: postTts } of jobs) {
    try {
      const r = await processPost(dir, { provider: postTts, cache, force })
      if (r.ok && r.cached) hits += 1
      else if (r.ok) generated += 1
    } catch (err) {
      failed += 1
      console.error(`[generate-audio] failed: ${path.relative(ROOT, dir)}`, err.message || err)
    }
  }

  console.log(
    `[generate-audio] done, generated: ${generated}, cache hits: ${hits}, failed: ${failed}`
  )
  if (failed) process.exit(1)
}

if (require.main === module) {
  main().catch((err) => {
    console.error("[generate-audio]", err)
    process.exit(1)
  })
}

module.exports = { processPost, providerFor }
