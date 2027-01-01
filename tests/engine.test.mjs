import assert from "node:assert/strict"
import { test } from "node:test"
import {
  defaults,
  easings,
  normalizeBezier,
  normalizeConfig,
  resolveEasing,
} from "../src/lib/animation/config.ts"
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

test("easing presets and custom cubic Bézier curves normalize and resolve safely", () => {
  assert.deepEqual(Object.keys(easings), [
    "linear",
    "ease-in",
    "ease-out",
    "ease-in-out",
    "smooth",
    "spring",
    "elastic",
    "custom",
  ])
  assert.deepEqual(normalizeBezier([-1, 5, 2, -4]), [0, 3, 1, -2])
  assert.deepEqual(normalizeBezier([NaN, 1, 0.5, 1]), [0.22, 1, 0.5, 1])
  assert.equal(
    resolveEasing({ easing: "custom", customBezier: [0.16, 1, 0.3, 1] }),
    "cubic-bezier(0.16, 1, 0.3, 1)",
  )
  assert.equal(resolveEasing({ easing: "spring" }), "cubic-bezier(0.34, 1.56, 0.64, 1)")
  assert.equal(resolveEasing({ easing: "elastic" }), "cubic-bezier(0.175, 1.4, 0.32, 1)")
  assert.equal(resolveEasing({ easing: "smooth" }), easings.smooth)
})
