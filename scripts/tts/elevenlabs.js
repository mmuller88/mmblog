/**
 * ElevenLabs provider. Cloned voice, Eleven v4.
 * Auth: ELEVENLABS_API_KEY, or a logged-in `elevenlabs` CLI (macOS Keychain).
 * Timing comes from character alignment, one mark per audio block.
 */

const fs = require("fs")
const { execFileSync } = require("child_process")

const VOICE_ID = "xpzxGf9TgIC8DzayqqKA"
const MODEL_ID = "eleven_v4"
const DEFAULT_MAX_CHARS = 9000

function maxCharsPerChunk() {
  const raw = process.env.ELEVENLABS_MAX_CHARS
  if (raw == null || raw === "") return DEFAULT_MAX_CHARS
  const n = Number.parseInt(raw, 10)
  return Number.isFinite(n) && n > 0 ? n : DEFAULT_MAX_CHARS
}
const SEP = "\n\n"

let configured

function isConfigured() {
  if (process.env.ELEVENLABS_API_KEY) return true
  if (configured !== undefined) return configured
  try {
    const out = execFileSync("elevenlabs", ["auth", "status", "--format", "json"], {
      encoding: "utf8",
    })
    configured = out.includes('"logged_in": true')
  } catch {
    configured = false
  }
  return configured
}

function voiceFor(tags) {
  return {
    id: VOICE_ID,
    name: "Martin Mueller",
    model: MODEL_ID,
    languageCode: (tags || []).includes("de") ? "de" : "en",
  }
}

function chunkParagraphs(paragraphs, maxChars = MAX_CHARS) {
  const chunks = []
  let texts = []
  let indices = []
  let len = 0

  for (let i = 0; i < paragraphs.length; i++) {
    const extra = texts.length ? SEP.length + paragraphs[i].length : paragraphs[i].length
    if (texts.length && len + extra > maxChars) {
      chunks.push({ texts, indices })
      texts = []
      indices = []
      len = 0
    }
    texts.push(paragraphs[i])
    indices.push(i)
    len += texts.length === 1 ? paragraphs[i].length : SEP.length + paragraphs[i].length
  }

  if (texts.length) chunks.push({ texts, indices })
  return chunks
}

function round2(n) {
  return Math.round(n * 100) / 100
}

function timingFromAlignment(paragraphs, alignment) {
  const spoken = (alignment.characters || []).join("")
  const starts = alignment.character_start_times_seconds || []
  const timing = []
  let from = 0

  for (let i = 0; i < paragraphs.length; i++) {
    const text = paragraphs[i]
    const idx = spoken.indexOf(text, from)
    if (idx < 0) throw new Error(`no alignment for paragraph ${i}`)
    timing.push({ p: i, t: round2(starts[idx] || 0) })
    from = idx + text.length
  }

  return timing
}

function alignmentDuration(alignment) {
  const ends = alignment.character_end_times_seconds || []
  return ends.length ? ends[ends.length - 1] : 0
}

/** mp3_44100_128 (~128 kbps). Alignment often ends before encoded audio. */
function mp3DurationSeconds(buf) {
  return (buf.length * 8) / 128000
}

function parseConvertResponse(body) {
  if (!body.audio_base64 || !body.alignment) {
    throw new Error("ElevenLabs response missing audio or alignment")
  }
  return {
    mp3: Buffer.from(body.audio_base64, "base64"),
    alignment: body.alignment,
  }
}

async function convertViaApi(text, voice) {
  const apiKey = process.env.ELEVENLABS_API_KEY
  if (!apiKey) throw new Error("ELEVENLABS_API_KEY is not set")
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voice.id}/with-timestamps`
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "xi-api-key": apiKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      text,
      model_id: voice.model,
      language_code: voice.languageCode,
      apply_text_normalization: "auto",
      output_format: "mp3_44100_128",
    }),
  })
  if (!res.ok) {
    const detail = await res.text().catch(() => "")
    throw new Error(
      `ElevenLabs API ${res.status}${detail ? `: ${detail.slice(0, 200)}` : ""}`
    )
  }
  return parseConvertResponse(await res.json())
}

function convertViaCli(text, voice) {
  const stdout = execFileSync(
    "elevenlabs",
    [
      "text-to-speech",
      "convert_with_timestamps",
      "--voice-id",
      voice.id,
      "--model-id",
      voice.model,
      "--language-code",
      voice.languageCode,
      "--output-format",
      "mp3_44100_128",
      "--apply-text-normalization",
      "auto",
      "--format",
      "json",
      "--text",
      text,
    ],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
  )
  return parseConvertResponse(JSON.parse(stdout))
}

async function convert(text, voice) {
  if (process.env.ELEVENLABS_API_KEY) {
    return convertViaApi(text, voice)
  }
  return convertViaCli(text, voice)
}

function loadPartial(partialFile, contentHash, chunkCount) {
  if (!partialFile || !contentHash || !fs.existsSync(partialFile)) return null
  try {
    const saved = JSON.parse(fs.readFileSync(partialFile, "utf8"))
    if (saved.contentHash !== contentHash || saved.nextChunk >= chunkCount) return null
    return {
      nextChunk: saved.nextChunk,
      buffers: saved.buffers.map((b) => Buffer.from(b, "base64")),
      timing: saved.timing,
      offset: saved.offset,
    }
  } catch {
    return null
  }
}

function savePartial(partialFile, contentHash, payload) {
  if (!partialFile || !contentHash) return
  fs.writeFileSync(
    partialFile,
    JSON.stringify({
      contentHash,
      nextChunk: payload.nextChunk,
      buffers: payload.buffers.map((b) => b.toString("base64")),
      timing: payload.timing,
      offset: payload.offset,
    })
  )
}

async function synthesize(paragraphs, voice, options = {}) {
  const { partialFile, contentHash } = options
  const chunks = chunkParagraphs(paragraphs, maxCharsPerChunk())
  const resumed = loadPartial(partialFile, contentHash, chunks.length)
  const buffers = resumed ? resumed.buffers : []
  const timing = resumed ? resumed.timing : []
  let offset = resumed ? resumed.offset : 0
  const startChunk = resumed ? resumed.nextChunk : 0

  console.log(
    `[generate-audio] ${chunks.length} chunk(s), ${voice.name} ${voice.languageCode}` +
      (startChunk ? `, resume at ${startChunk + 1}` : "")
  )

  for (let ci = startChunk; ci < chunks.length; ci++) {
    const chunk = chunks[ci]
    const { mp3, alignment } = await convert(chunk.texts.join(SEP), voice)
    for (const row of timingFromAlignment(chunk.texts, alignment)) {
      timing.push({
        p: chunk.indices[row.p],
        t: round2(offset + row.t),
      })
    }
    buffers.push(mp3)
    offset += mp3DurationSeconds(mp3)
    savePartial(partialFile, contentHash, {
      nextChunk: ci + 1,
      buffers,
      timing,
      offset,
    })
  }

  if (partialFile && fs.existsSync(partialFile)) fs.unlinkSync(partialFile)
  return { mp3: Buffer.concat(buffers), timing }
}

module.exports = {
  id: "elevenlabs",
  isConfigured,
  voiceFor,
  synthesize,
  chunkParagraphs,
  timingFromAlignment,
  mp3DurationSeconds,
}
