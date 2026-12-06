/**
 * ElevenLabs provider. Cloned voice, Eleven v4.
 * Auth: ELEVENLABS_API_KEY, or a logged-in `elevenlabs` CLI (macOS Keychain).
 * Timing comes from character alignment, one mark per audio block.
 */

const { execFileSync } = require("child_process")

const VOICE_ID = "xpzxGf9TgIC8DzayqqKA"
const MODEL_ID = "eleven_v4"
const MAX_CHARS = 9000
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

function convert(text, voice) {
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
  const body = JSON.parse(stdout)
  if (!body.audio_base64 || !body.alignment) {
    throw new Error("ElevenLabs response missing audio or alignment")
  }
  return {
    mp3: Buffer.from(body.audio_base64, "base64"),
    alignment: body.alignment,
  }
}

async function synthesize(paragraphs, voice) {
  const chunks = chunkParagraphs(paragraphs)
  const buffers = []
  const timing = []
  let offset = 0

  console.log(`[generate-audio] ${chunks.length} chunk(s), ${voice.name} ${voice.languageCode}`)

  for (const chunk of chunks) {
    const { mp3, alignment } = convert(chunk.texts.join(SEP), voice)
    for (const row of timingFromAlignment(chunk.texts, alignment)) {
      timing.push({
        p: chunk.indices[row.p],
        t: round2(offset + row.t),
      })
    }
    buffers.push(mp3)
    offset += alignmentDuration(alignment)
  }

  return { mp3: Buffer.concat(buffers), timing }
}

module.exports = {
  id: "elevenlabs",
  isConfigured,
  voiceFor,
  synthesize,
  chunkParagraphs,
  timingFromAlignment,
}
