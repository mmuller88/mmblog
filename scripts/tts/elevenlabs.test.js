const test = require("node:test")
const assert = require("node:assert/strict")
const { chunkParagraphs, timingFromAlignment, mp3DurationSeconds } = require("./elevenlabs")

test("timing uses the start of each paragraph", () => {
  const paragraphs = ["Hello", "World"]
  const text = "Hello\n\nWorld"
  const characters = [...text]
  const character_start_times_seconds = characters.map((_, i) => i * 0.1)
  assert.deepEqual(timingFromAlignment(paragraphs, { characters, character_start_times_seconds }), [
    { p: 0, t: 0 },
    { p: 1, t: 0.7 },
  ])
})

test("missing paragraph fails", () => {
  assert.throws(
    () => timingFromAlignment(["Gone"], { characters: ["x"], character_start_times_seconds: [0] }),
    /no alignment/
  )
})

test("mp3 duration estimate for 128 kbps", () => {
  assert.equal(mp3DurationSeconds(Buffer.alloc(16000)), 1)
})

test("chunks split before the character cap", () => {
  const paragraphs = ["aaaa", "bbbb", "cccc"]
  const chunks = chunkParagraphs(paragraphs, 10)
  assert.deepEqual(
    chunks.map((c) => c.texts),
    [
      ["aaaa", "bbbb"],
      ["cccc"],
    ]
  )
  assert.deepEqual(chunks.map((c) => c.indices), [[0, 1], [2]])
})
