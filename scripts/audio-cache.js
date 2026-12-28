/**
 * Content hash and S3 cache for generated post audio.
 * Bump PIPELINE_VERSION when synthesis or the timing shape changes.
 * Old objects stay in the bucket.
 */

const crypto = require("crypto")
const {
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} = require("@aws-sdk/client-s3")

const PIPELINE_VERSION = 2

function stable(value) {
  if (Array.isArray(value)) return value.map(stable)
  if (value && typeof value === "object") {
    const out = {}
    for (const key of Object.keys(value).sort()) out[key] = stable(value[key])
    return out
  }
  return value
}

function audioHash({ provider, voice, paragraphs, pipelineVersion = PIPELINE_VERSION }) {
  const body = JSON.stringify(
    stable({
      v: pipelineVersion,
      provider,
      voice,
      paragraphs,
    })
  )
  return crypto.createHash("sha256").update(body).digest("hex").slice(0, 16)
}

function isNotFound(err) {
  const name = err && (err.name || err.Code)
  const status = err && err.$metadata && err.$metadata.httpStatusCode
  return name === "NoSuchKey" || name === "NotFound" || status === 404
}

async function readObject(client, bucket, key) {
  try {
    const res = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }))
    const bytes = await res.Body.transformToByteArray()
    return Buffer.from(bytes)
  } catch (err) {
    if (isNotFound(err)) return null
    throw err
  }
}

function createS3Cache(bucket, client) {
  const s3 =
    client || new S3Client({ region: process.env.AWS_REGION || "us-east-1" })

  return {
    async get(folder, hash) {
      const base = `${folder}/${hash}`
      const [mp3, timingRaw] = await Promise.all([
        readObject(s3, bucket, `${base}/audio.mp3`),
        readObject(s3, bucket, `${base}/audio-timing.json`),
      ])
      if (!mp3 || !timingRaw) return null
      return { mp3, timing: JSON.parse(timingRaw.toString("utf8")) }
    },

    async latest(folder) {
      let token
      let best = null
      do {
        const res = await s3.send(
          new ListObjectsV2Command({
            Bucket: bucket,
            Prefix: `${folder}/`,
            ContinuationToken: token,
          })
        )
        for (const obj of res.Contents || []) {
          if (!obj.Key || !obj.Key.endsWith("/audio.mp3")) continue
          if (!best || obj.LastModified > best.LastModified) best = obj
        }
        token = res.IsTruncated ? res.NextContinuationToken : undefined
      } while (token)
      if (!best) return null
      const hash = best.Key.split("/")[1]
      if (!hash) return null
      return this.get(folder, hash)
    },

    async put(folder, hash, { mp3, timing }) {
      const base = `${folder}/${hash}`
      await s3.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: `${base}/audio.mp3`,
          Body: mp3,
          ContentType: "audio/mpeg",
        })
      )
      await s3.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: `${base}/audio-timing.json`,
          Body: JSON.stringify(timing),
          ContentType: "application/json",
        })
      )
    },
  }
}

module.exports = { PIPELINE_VERSION, audioHash, createS3Cache }
