/**
 * Google Cloud TTS provider.
 * Auth: GOOGLE_TTS_CREDENTIALS (base64 SA JSON) or GOOGLE_APPLICATION_CREDENTIALS.
 */

const tts = require("@google-cloud/text-to-speech")

const MAX_SSML = 4500

const VOICES = {
  en: { name: "en-US-Neural2-D", languageCode: "en-US" },
  de: { name: "de-DE-Neural2-B", languageCode: "de-DE" },
}

function hasCredentials() {
  return !!(
    process.env.GOOGLE_TTS_CREDENTIALS ||
    process.env.GOOGLE_APPLICATION_CREDENTIALS
  )
}

function getClient() {
  const b64 = process.env.GOOGLE_TTS_CREDENTIALS
  const opts = b64
    ? { credentials: JSON.parse(Buffer.from(b64.trim(), "base64").toString("utf8")) }
    : {}
  return new tts.v1beta1.TextToSpeechClient(opts)
}

let client
function clientOnce() {
  if (!client) client = getClient()
  return client
}

function voiceFor(tags) {
  return (tags || []).includes("de") ? VOICES.de : VOICES.en
}

function escapeXml(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

/**
 * Build SSML chunks from paragraphs, each under MAX_SSML bytes.
 * Returns [{ ssml, markIndices }] where markIndices maps mark names to
 * global paragraph indices.
 */
function buildSsmlChunks(paragraphs) {
  const chunks = []
  let ssmlParts = []
  let ssmlLen = 0
  let markMap = {}
  const OVERHEAD = 30

  for (let i = 0; i < paragraphs.length; i++) {
    const escaped = escapeXml(paragraphs[i])
    const markTag = `<mark name="p${i}"/>`
    const segment = `${markTag}${escaped} `
    const segLen = segment.length + OVERHEAD

    if (ssmlLen + segLen > MAX_SSML && ssmlParts.length > 0) {
      ssmlParts.push(`<mark name="_end"/>`)
      chunks.push({ ssml: `<speak>${ssmlParts.join("")}</speak>`, markMap })
      ssmlParts = []
      ssmlLen = 0
      markMap = {}
    }

    ssmlParts.push(segment)
    ssmlLen += segment.length
    markMap[`p${i}`] = i
  }

  if (ssmlParts.length) {
    ssmlParts.push(`<mark name="_end"/>`)
    chunks.push({ ssml: `<speak>${ssmlParts.join("")}</speak>`, markMap })
  }

  return chunks
}

async function synthesizeWithTiming(ttsClient, ssmlChunks, voice) {
  const audioBuffers = []
  const timing = []
  let cumulativeSeconds = 0

  for (const chunk of ssmlChunks) {
    const [response] = await ttsClient.synthesizeSpeech({
      input: { ssml: chunk.ssml },
      voice: { languageCode: voice.languageCode, name: voice.name },
      audioConfig: { audioEncoding: "MP3" },
      enableTimePointing: ["SSML_MARK"],
    })

    if (!response.audioContent) throw new Error("Empty audioContent from TTS")

    const buf = Buffer.isBuffer(response.audioContent)
      ? response.audioContent
      : Buffer.from(response.audioContent, "base64")
    audioBuffers.push(buf)

    const timepoints = response.timepoints || []
    let chunkEndTime = 0
    for (const tp of timepoints) {
      if (tp.markName === "_end") {
        chunkEndTime = Number(tp.timeSeconds)
        continue
      }
      const pIdx = chunk.markMap[tp.markName]
      if (pIdx !== undefined) {
        timing.push({
          p: pIdx,
          t: Math.round((cumulativeSeconds + Number(tp.timeSeconds)) * 100) / 100,
        })
      }
    }

    cumulativeSeconds += chunkEndTime || estimateMp3Duration(buf)
  }

  return { mp3: Buffer.concat(audioBuffers), timing }
}

/**
 * Rough MP3 duration estimate from file size.
 * Google TTS outputs ~32kbps MP3. Used only for cumulative chunk offsets.
 * Timepoints within a chunk are precise from the API.
 */
function estimateMp3Duration(buf) {
  return (buf.length * 8) / 32000
}

async function synthesize(paragraphs, voice) {
  const ssmlChunks = buildSsmlChunks(paragraphs)
  console.log(`[generate-audio] ${ssmlChunks.length} chunk(s), ${voice.name}`)
  return synthesizeWithTiming(clientOnce(), ssmlChunks, voice)
}

module.exports = {
  id: "google",
  isConfigured: hasCredentials,
  voiceFor,
  synthesize,
}
