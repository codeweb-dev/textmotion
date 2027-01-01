import assert from "node:assert/strict"
import { existsSync } from "node:fs"
import { registerHooks } from "node:module"
import { test } from "node:test"
import { fileURLToPath, URL } from "node:url"

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.endsWith(".css")) {
      return { url: "data:text/javascript,", shortCircuit: true }
    }
    if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      !/\.[a-z0-9]+$/i.test(specifier) &&
      context.parentURL?.startsWith("file:")
    ) {
      const candidate = new URL(`${specifier}.ts`, context.parentURL)
      if (existsSync(fileURLToPath(candidate))) {
        return { url: candidate.href, shortCircuit: true }
      }
    }
    return nextResolve(specifier, context)
  },
})

const { easings } = await import("../src/lib/animation/config.ts")
const { typewriterStartOffsets } = await import("../src/lib/animation/effects/typewriter.ts")
const { animationDefinitions } = await import("../src/lib/animation/definitions.ts")
const { getPresetsForEffect } = await import("../src/lib/animation/presets.ts")
const { getSupportedUnits } = await import("../src/lib/animation/units.ts")
const {
  buildPlaygroundSearch,
  defaultCanvas,
  getActiveUnit,
  getContrastRatio,
  getEffectiveProperties,
  parsePlaygroundSearch,
  sanitizeHexColor,
} = await import("../src/lib/playground.ts")

const { generateAgentPrompt, generateConfigJson, generateReactExample, generateVanillaExample } =
  await import("../src/lib/integration.ts")

test("typewriter cadence leaves deliberate pauses at punctuation in either direction", () => {
  const groups = ["W", "a", "i", "t", ",", " ", "n", "o", "w", "."].map((text) => [{ text }])
  const config = {
    ...animationDefinitions.find(({ id }) => id === "typewriter").defaults,
    stagger: 40,
  }
  assert.deepEqual(
    typewriterStartOffsets(groups, config),
    [0, 40, 80, 120, 160, 232, 254, 294, 334, 374],
  )
  assert.deepEqual(
    typewriterStartOffsets(groups, { ...config, direction: "reverse" }),
    [446, 406, 366, 326, 254, 232, 192, 152, 112, 0],
  )
})

test("all 40 animation presets only reference supported properties and units", () => {
  assert.equal(animationDefinitions.length, 40)
  for (const effect of animationDefinitions) {
    const units = getSupportedUnits(effect.id, effect.unit)
    assert.ok(units.includes(effect.unit), `${effect.id} default unit must be supported`)
    const presets = getPresetsForEffect(effect.id)
    assert.ok(presets.length >= 2, `${effect.id} should have curated presets`)
    for (const preset of presets) {
      const targetUnit = preset.config.unit ?? effect.unit
      assert.ok(units.includes(targetUnit), `${effect.id}/${preset.id} invalid unit ${targetUnit}`)
      const allowed = new Set(getEffectiveProperties(effect, targetUnit))
      for (const key of Object.keys(preset.config)) {
        if (key === "unit") continue
        assert.ok(
          allowed.has(key),
          `${effect.id}/${preset.id} sets unsupported property "${key}" for unit "${targetUnit}"`,
        )
        if (key === "easing") {
          assert.ok(Object.hasOwn(easings, preset.config.easing))
        }
      }
    }
  }
})

test("URL serialization round-trips valid state and strips invalid or unsupported values", () => {
  const blur = animationDefinitions.find((effect) => effect.id === "blur-reveal")
  const search = buildPlaygroundSearch(
    blur,
    "Line one\nCafe\u0301 👩🏽‍💻",
    {
      ...blur.defaults,
      duration: 840,
      stagger: 95,
      easing: "custom",
      customBezier: [0.16, 1, 0.3, 1],
      unit: "word",
      direction: "reverse",
      loop: true,
    },
    {
      fontSize: 48,
      fontWeight: 700,
      align: "left",
      color: "#ffffff",
      background: "#121212",
      width: 480,
      height: 360,
    },
  )
  const parsed = parsePlaygroundSearch(search)
  assert.equal(parsed.hasParams, true)
  assert.equal(parsed.warning, undefined)
  assert.equal(parsed.state.animationId, "blur-reveal")
  assert.equal(parsed.state.text, "Line one\nCafe\u0301 👩🏽‍💻")
  assert.equal(parsed.state.config.duration, 840)
  assert.equal(parsed.state.config.stagger, 95)
  assert.equal(parsed.state.config.easing, "custom")
  assert.deepEqual(parsed.state.config.customBezier, [0.16, 1, 0.3, 1])
  assert.equal(parsed.state.config.unit, "word")
  assert.equal(parsed.state.config.direction, "reverse")
  assert.equal(parsed.state.config.loop, true)
  assert.deepEqual(parsed.state.canvas, {
    fontSize: 48,
    fontWeight: 700,
    align: "left",
    color: "#ffffff",
    background: "#121212",
    width: 480,
    height: 360,
  })

  const bad = parsePlaygroundSearch(
    "?animation=does-not-exist&duration=999999&color=javascript:alert(1)&bg=nope&easing=elastic&unit=line",
  )
  assert.ok(bad.warning)
  assert.equal(bad.state.animationId, "blur-reveal")
  assert.equal(bad.state.config.duration, 3000)
  assert.equal(bad.state.canvas.color, defaultCanvas.color)
  assert.equal(bad.state.canvas.background, defaultCanvas.background)

  const elastic = parsePlaygroundSearch("?animation=elastic-reveal&easing=linear&unit=word")
  assert.equal(elastic.state.config.easing, "ease-out")
  assert.equal(elastic.state.config.unit, "word")
  assert.match(elastic.warning ?? "", /easing/i)
})

test("color sanitization and contrast calculation stay strict", () => {
  assert.equal(sanitizeHexColor("fff", "#000000"), "#ffffff")
  assert.equal(sanitizeHexColor("#0F0F0F", "#ffffff"), "#0f0f0f")
  assert.equal(sanitizeHexColor("red", "#0f0f0f"), "#0f0f0f")
  assert.equal(sanitizeHexColor("url(evil)", "#0f0f0f"), "#0f0f0f")
  assert.equal(getContrastRatio("#000000", "#ffffff"), 21)
  assert.equal(getContrastRatio("#0f0f0f", "#0f0f0f"), 1)
})

test("generated code, configuration JSON, and AI prompts match every registered effect", () => {
  for (const effect of animationDefinitions) {
    const react = generateReactExample(effect, effect.previewText, effect.defaults, defaultCanvas)
    assert.ok(react.includes(`./${effect.id}.mjs`))
    assert.ok(react.includes(`./${effect.id}.css`))
    assert.doesNotMatch(react, /TODO|placeholder|@textmotion\//i)
    assert.doesNotMatch(react, /@\/lib\/|className=/)

    const json = JSON.parse(
      generateConfigJson(effect, effect.previewText, effect.defaults, defaultCanvas),
    )
    assert.equal(json.animation, effect.id)
    assert.equal(json.unit, getActiveUnit(effect, effect.defaults))
    assert.equal(json.text, effect.previewText)
    assert.deepEqual(json.dependencies, ["react@^19"])
    if (effect.properties.includes("easing")) {
      assert.ok("resolvedEasing" in json, `${effect.id} should export resolvedEasing`)
    } else {
      assert.ok(!("easing" in json.config), `${effect.id} must not export easing`)
    }

    const prompt = generateAgentPrompt(
      effect,
      effect.previewText,
      effect.defaults,
      { component: "// component", css: "/* css */", types: "// types", license: "MIT License" },
      defaultCanvas,
    )
    assert.match(prompt, new RegExp(`\\(${effect.id}\\)`))
    assert.match(prompt, /```json/)
    assert.match(prompt, /```tsx/)
    assert.match(prompt, /Supported config properties/)
    assert.match(prompt, /\/\/ component/)
    assert.match(prompt, /\/\* css \*\//)
    assert.match(generateVanillaExample(effect, "<hello>", effect.defaults), /&lt;hello&gt;/)
    assert.doesNotMatch(prompt, /@textmotion\//i)
  }
})
