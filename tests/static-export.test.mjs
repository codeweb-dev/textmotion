import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { test } from "node:test"
import { URL } from "node:url"

test("the static export contains the Text Motion entry page", async () => {
  const html = await readFile(new URL("../out/index.html", import.meta.url), "utf8")

  assert.match(html, /<html\b[^>]*\blang="en"/)
  assert.match(html, /<title>Text Motion<\/title>/)
  assert.match(html, /<h1[^>]*>Words in motion\.<\/h1>/)
  assert.match(html, /href="\/animations\/"[^>]*>Explore animations/)
  assert.match(html, /href="\/playground\/"[^>]*>Playground/)
  assert.doesNotMatch(html, /href="\/(?:docs|animation-review|engine-review|design-system)\//)
})

test("the public library exports a readable preview and source page for each effect", async () => {
  const read = (path) => readFile(new URL(`../out/${path}`, import.meta.url), "utf8")
  const library = await read("animations/index.html")
  const slugs = new Set(
    Array.from(library.matchAll(/href="\/animations\/([\w-]+)\/"/g), ([, slug]) => slug),
  )

  assert.match(library, /<h1>Animations<\/h1>/)
  assert.equal(slugs.size, 40)
  assert.equal((library.match(/class="tm-source"/g) ?? []).length, 40)
  for (const slug of slugs) {
    const page = await read(`animations/${slug}/index.html`)
    assert.match(page, new RegExp(`<title>[^<]+ · Text Motion</title>`), slug)
    assert.match(page, /<div class="tm-source">[^<]+<\/div>/, slug)
    assert.match(page, /<h2[^>]*>Integration<\/h2>/, slug)
    assert.match(page, /View as Markdown/, slug)
    const source = JSON.parse(await read(`integrations/${slug}/react.json`))
    assert.match(source.component, /^"use client";/, slug)
    assert.doesNotMatch(source.component, /from ["'](?:@textmotion|@\/|next|motion)/, slug)
    assert.match(source.css, /\.tm-source/, slug)
    assert.match(source.types, /export declare function TextMotion/, slug)
    assert.match(page, /<h2[^>]*>Related animations<\/h2>/, slug)
    assert.match(page, new RegExp(`href="/playground/\\?animation=${slug}"`), slug)
    assert.match(page, /Open in Playground/, slug)
  }
})

test("the playground statically exports with readable preview text and no JS dependency", async () => {
  const html = await readFile(new URL("../out/playground/index.html", import.meta.url), "utf8")
  assert.match(html, /<title>Playground · Text Motion<\/title>/)
  assert.match(html, /<h1>Playground<\/h1>/)
  assert.match(html, /class="tm-source"/)
  assert.match(html, /class="tm-overlay" aria-hidden="true"/)
  assert.match(html, /<h2[^>]*>Generated code<\/h2>/)
})

test("the static export contains the review route and its local assets", async () => {
  const read = (path) => readFile(new URL(`../out/${path}`, import.meta.url))
  const html = (await read("design-system/index.html")).toString()

  assert.match(html, /<meta name="robots" content="noindex, nofollow"/)
  assert.match(html, /<h1>Design system<\/h1>/)
  for (const id of ["brand", "foundations", "components", "preview"]) {
    assert.match(html, new RegExp(`<section[^>]*id="${id}"`))
  }

  for (const asset of ["brand/wordmark.svg", "brand/mark.svg", "icon.svg"]) {
    assert.match(html, new RegExp(`href="/${asset}`))
    assert.match((await read(asset)).toString(), /^<svg\b/)
  }

  for (const cue of ["click", "pop"]) {
    assert.equal((await read(`sounds/${cue}.wav`)).toString("ascii", 0, 4), "RIFF")
  }
})

test("the engine review exports all six readable previews before JavaScript runs", async () => {
  const html = await readFile(new URL("../out/engine-review/index.html", import.meta.url), "utf8")
  assert.match(html, /<meta name="robots" content="noindex, nofollow"/)
  assert.match(html, /<h1>Animation engine review<\/h1>/)
  for (const name of [
    "Soft Reveal",
    "Blur Reveal",
    "Typewriter",
    "Wave",
    "Character Scramble",
    "Elastic Reveal",
  ]) {
    assert.match(html, new RegExp(`<h2[^>]*>${name}</h2>`))
  }
  assert.match(html, /<div class="tm-source">Look a little closer\.\n見えてくる。<\/div>/)
  assert.equal((html.match(/class="tm-overlay" aria-hidden="true"/g) ?? []).length, 6)
})

test("the collection exports exactly 40 readable and individually named previews", async () => {
  const html = await readFile(
    new URL("../out/animation-review/index.html", import.meta.url),
    "utf8",
  )
  assert.match(html, /<meta name="robots" content="noindex, nofollow"/)
  assert.match(html, /<h1>Animation review<\/h1>/)
  const names = Array.from(html.matchAll(/<h2 id="[^"]+-title">([^<]+)<\/h2>/g), ([, name]) => name)
  assert.deepEqual(names, [
    "Soft Reveal",
    "Blur Reveal",
    "Mask Reveal",
    "Curtain Reveal",
    "Ink Reveal",
    "Line Reveal",
    "Focus Reveal",
    "Split Reveal",
    "Typewriter",
    "Character Scramble",
    "Terminal",
    "Rolling Letters",
    "Decoder",
    "Slot Text",
    "Wave",
    "Elastic Reveal",
    "Floating Letters",
    "Magnetic Text",
    "Ripple",
    "Pendulum",
    "Domino",
    "Chromatic Glitch",
    "Digital Corruption",
    "Liquid Warp",
    "Stretch",
    "Comic Glitch",
    "Signal Interference",
    "Jitter",
    "Word Morph",
    "Letter Flip",
    "Perspective Rotate",
    "Text Scatter",
    "Letter Assembly",
    "Text Compression",
    "Gradient Flow",
    "Shimmer",
    "Tracking",
    "Spotlight",
    "Ink Bleed",
    "Color Sweep",
  ])
  assert.equal((html.match(/class="tm-source"/g) ?? []).length, names.length)
  assert.equal((html.match(/class="tm-overlay" aria-hidden="true"/g) ?? []).length, names.length)
})
