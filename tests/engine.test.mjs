import assert from "node:assert/strict"
import { test } from "node:test"
import { defaults, normalizeConfig } from "../src/lib/animation/config.ts"
import { segmentText } from "../src/lib/animation/segments.ts"

test("grapheme offsets preserve emoji, combining marks, Indic text and line endings", () => {
  const text = "👩🏽‍💻 Cafe\u0301\r\nनमस्ते 🇵🇭"
  const parts = segmentText(text, "character", "en")
  assert.deepEqual(
    parts.map(({ text }) => text),
    ["👩🏽‍💻", " ", "C", "a", "f", "e\u0301", "\r\n", "न", "म", "स्ते", " ", "🇵🇭"],
  )
  for (const part of parts) {
    assert.equal(text.slice(part.index, part.index + part.text.length), part.text)
  }
})

test("word segmentation keeps punctuation, whitespace and dictionary-based boundaries", () => {
  const text = "你好，世界！ مرحبا بالعالم\nNext line."
  const parts = segmentText(text, "word", "zh")
  assert.equal(parts.map(({ text }) => text).join(""), text)
  assert.ok(parts.some(({ text }) => text === "你好"))
  assert.ok(parts.some(({ text }) => text === "بالعالم"))
  assert.ok(parts.some(({ text }) => text === "\n"))
})

test("numeric playback configuration stays finite and bounded", () => {
  const config = normalizeConfig(defaults, {
    duration: 0,
    delay: -1,
    speed: Infinity,
    repeat: 2.7,
    intensity: 20,
  })
  assert.deepEqual(config, { ...defaults, duration: 100, delay: 0, repeat: 3, intensity: 2 })
})
