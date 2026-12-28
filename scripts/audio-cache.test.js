const fs = require("fs")
const os = require("os")
const path = require("path")
const test = require("node:test")
const assert = require("node:assert/strict")
const { GetObjectCommand, ListObjectsV2Command } = require("@aws-sdk/client-s3")
const { audioHash, createS3Cache } = require("./audio-cache")
const { processPost } = require("./generate-audio")

const voice = { languageCode: "en-US", name: "en-US-Neural2-D" }

function hashOf(overrides = {}) {
  return audioHash({
    provider: "google",
    voice,
    paragraphs: ["Hello"],
    ...overrides,
  })
}

function writePost(dir, body = "Hello world.\n\nSecond paragraph.") {
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(
    path.join(dir, "index.md"),
    `---\ntitle: T\naudio: "audio.mp3"\ntags: ["eng"]\n---\n\n${body}\n`
  )
}

function provider(calls, opts = {}) {
  return {
    id: opts.id || "fake",
    isConfigured: () => opts.configured !== false,
    voiceFor: () => ({ name: "v" }),
    synthesize: async (paragraphs) => {
      calls.push(paragraphs)
      return { mp3: Buffer.from(`mp3:${calls.length}`), timing: [{ p: 0, t: 0 }] }
    },
  }
}

function memoryCache() {
  const store = new Map()
  return {
    gets: 0,
    puts: 0,
    async get(folder, hash) {
      this.gets += 1
      return store.get(`${folder}/${hash}`) || null
    },
    async put(folder, hash, value) {
      this.puts += 1
      store.set(`${folder}/${hash}`, value)
    },
    async latest(folder) {
      let found = null
      for (const [key, value] of store) {
        if (key.startsWith(`${folder}/`)) found = value
      }
      return found
    },
  }
}

function tempDir() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "mmblog-audio-"))
  const dir = path.join(root, "post")
  fs.mkdirSync(dir)
  return dir
}

test("hash is stable and changes with each input", () => {
  assert.match(hashOf(), /^[0-9a-f]{16}$/)
  assert.equal(hashOf(), hashOf())
  assert.equal(hashOf(), hashOf({ voice: { name: "en-US-Neural2-D", languageCode: "en-US" } }))
  assert.notEqual(hashOf(), hashOf({ paragraphs: ["Hello!"] }))
  assert.notEqual(hashOf(), hashOf({ provider: "polly" }))
  assert.notEqual(hashOf(), hashOf({ voice: { name: "other", languageCode: "en-US" } }))
})

test("miss synthesizes and puts", async () => {
  const dir = tempDir()
  writePost(dir)
  const calls = []
  const cache = memoryCache()
  const r = await processPost(dir, { provider: provider(calls), cache, force: false })
  assert.equal(r.ok, true)
  assert.equal(calls.length, 1)
  assert.equal(cache.puts, 1)
  assert.equal(fs.readFileSync(path.join(dir, "audio.mp3"), "utf8"), "mp3:1")
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir, "audio-timing.json"), "utf8")), [
    { p: 0, t: 0 },
  ])
  assert.match(fs.readFileSync(path.join(dir, "audio.hash"), "utf8"), /^[0-9a-f]{16}\n$/)
  assert.match(fs.readFileSync(path.join(dir, "index.md"), "utf8"), /audioTiming: "audio-timing.json"/)
})

test("hit skips synthesis", async () => {
  const src = tempDir()
  writePost(src)
  const calls = []
  const cache = memoryCache()
  const p = provider(calls)
  await processPost(src, { provider: p, cache, force: false })

  const dir = tempDir()
  writePost(dir)
  const getsBefore = cache.gets
  const r = await processPost(dir, { provider: p, cache, force: false })
  assert.equal(r.cached, true)
  assert.equal(calls.length, 1)
  assert.equal(cache.puts, 1)
  assert.ok(cache.gets > getsBefore)
  assert.equal(fs.readFileSync(path.join(dir, "audio.mp3"), "utf8"), "mp3:1")
})

test("local hash skips cache and synthesis", async () => {
  const dir = tempDir()
  writePost(dir)
  const calls = []
  const cache = memoryCache()
  const p = provider(calls)
  await processPost(dir, { provider: p, cache, force: false })
  const gets = cache.gets
  const r = await processPost(dir, { provider: p, cache, force: false })
  assert.equal(r.reason, "local")
  assert.equal(calls.length, 1)
  assert.equal(cache.gets, gets)
})

test("force re-synthesizes", async () => {
  const dir = tempDir()
  writePost(dir)
  const calls = []
  const cache = memoryCache()
  const p = provider(calls)
  await processPost(dir, { provider: p, cache, force: false })
  const gets = cache.gets
  const r = await processPost(dir, { provider: p, cache, force: true })
  assert.equal(r.ok, true)
  assert.equal(r.cached, undefined)
  assert.equal(calls.length, 2)
  assert.equal(cache.puts, 2)
  assert.equal(cache.gets, gets)
  assert.equal(fs.readFileSync(path.join(dir, "audio.mp3"), "utf8"), "mp3:2")
})

test("cache hit does not need credentials", async () => {
  const src = tempDir()
  writePost(src)
  const calls = []
  const cache = memoryCache()
  await processPost(src, { provider: provider(calls), cache, force: false })

  const dir = tempDir()
  writePost(dir)
  const r = await processPost(dir, {
    provider: provider(calls, { configured: false }),
    cache,
    force: false,
  })
  assert.equal(r.cached, true)
  assert.equal(calls.length, 1)
})

test("miss without credentials skips the post", async () => {
  const dir = tempDir()
  writePost(dir)
  const calls = []
  const r = await processPost(dir, {
    provider: provider(calls, { configured: false }),
    cache: memoryCache(),
    force: false,
  })
  assert.equal(r.reason, "no credentials")
  assert.equal(calls.length, 0)
  assert.equal(fs.existsSync(path.join(dir, "audio.mp3")), false)
})

test("s3 errors other than not-found fail", async () => {
  const dir = tempDir()
  writePost(dir)
  const cache = {
    async get() {
      const err = new Error("denied")
      err.name = "AccessDenied"
      err.$metadata = { httpStatusCode: 403 }
      throw err
    },
    async put() {
      throw new Error("put should not run")
    },
  }
  await assert.rejects(
    () => processPost(dir, { provider: provider([]), cache, force: false }),
    /denied/
  )
})

function notFound() {
  const err = new Error("missing")
  err.name = "NoSuchKey"
  err.$metadata = { httpStatusCode: 404 }
  return err
}

function body(text) {
  return { Body: { transformToByteArray: async () => Buffer.from(text) } }
}

test("s3 get requires both objects and put writes timing last", async () => {
  const objects = new Map()
  const order = []
  const client = {
    async send(cmd) {
      const key = cmd.input.Key
      order.push(key)
      if (cmd instanceof GetObjectCommand) {
        if (!objects.has(key)) throw notFound()
        return body(objects.get(key))
      }
      objects.set(key, Buffer.from(cmd.input.Body))
      return {}
    },
  }
  const cache = createS3Cache("bucket", client)
  assert.equal(await cache.get("post", "abc"), null)

  await cache.put("post", "abc", { mp3: Buffer.from("audio"), timing: [{ p: 0, t: 1.5 }] })
  assert.deepEqual(order.slice(-2), ["post/abc/audio.mp3", "post/abc/audio-timing.json"])

  const hit = await cache.get("post", "abc")
  assert.equal(hit.mp3.toString(), "audio")
  assert.deepEqual(hit.timing, [{ p: 0, t: 1.5 }])

  objects.delete("post/abc/audio-timing.json")
  assert.equal(await cache.get("post", "abc"), null)
})

test("quota reuses previous audio and keeps the old hash", async () => {
  const src = tempDir()
  writePost(src, "Hello world.")
  const calls = []
  const cache = memoryCache()
  await processPost(src, { provider: provider(calls), cache, force: false })
  const oldHash = fs.readFileSync(path.join(src, "audio.hash"), "utf8")

  writePost(src, "Changed paragraph.")
  const quota = provider(calls)
  quota.synthesize = async () => {
    calls.push("quota")
    throw new Error("quota_exceeded")
  }
  const r = await processPost(src, { provider: quota, cache, force: false })
  assert.equal(r.reused, true)
  assert.equal(fs.readFileSync(path.join(src, "audio.mp3"), "utf8"), "mp3:1")
  assert.equal(fs.readFileSync(path.join(src, "audio.hash"), "utf8"), oldHash)
  assert.equal(cache.puts, 1)
})

test("quota on cli stdout still reuses previous audio", async () => {
  const src = tempDir()
  writePost(src, "Hello world.")
  const calls = []
  const cache = memoryCache()
  await processPost(src, { provider: provider(calls), cache, force: false })

  writePost(src, "Changed paragraph.")
  const quota = provider(calls)
  quota.synthesize = async () => {
    const err = new Error("Command failed: elevenlabs")
    err.stdout = '{"code":"quota_exceeded"}'
    throw err
  }
  const r = await processPost(src, { provider: quota, cache, force: false })
  assert.equal(r.reused, true)
  assert.equal(fs.readFileSync(path.join(src, "audio.mp3"), "utf8"), "mp3:1")
})

test("quota without previous audio skips the post", async () => {
  const dir = tempDir()
  writePost(dir)
  const quota = provider([])
  quota.synthesize = async () => {
    throw new Error("quota_exceeded")
  }
  const r = await processPost(dir, { provider: quota, cache: memoryCache(), force: false })
  assert.equal(r.reason, "quota")
  assert.equal(fs.existsSync(path.join(dir, "audio.mp3")), false)
})

test("s3 latest returns the newest complete audio", async () => {
  const objects = new Map([
    ["post/old/audio.mp3", "old"],
    ["post/old/audio-timing.json", "[]"],
    ["post/new/audio.mp3", "new"],
    ["post/new/audio-timing.json", "[1]"],
  ])
  const client = {
    async send(cmd) {
      if (cmd instanceof ListObjectsV2Command) {
        return {
          Contents: [
            { Key: "post/old/audio.mp3", LastModified: new Date("2026-01-01") },
            { Key: "post/new/audio.mp3", LastModified: new Date("2026-06-01") },
          ],
        }
      }
      const key = cmd.input.Key
      if (!objects.has(key)) throw notFound()
      return body(objects.get(key))
    },
  }
  const cache = createS3Cache("bucket", client)
  const hit = await cache.latest("post")
  assert.equal(hit.mp3.toString(), "new")
  assert.deepEqual(hit.timing, [1])
})

test("s3 get throws on non-404", async () => {
  const client = {
    async send() {
      const err = new Error("slow down")
      err.name = "SlowDown"
      err.$metadata = { httpStatusCode: 503 }
      throw err
    },
  }
  const cache = createS3Cache("bucket", client)
  await assert.rejects(() => cache.get("post", "abc"), /slow down/)
})
