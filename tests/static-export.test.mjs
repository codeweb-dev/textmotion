import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { test } from "node:test"
import { URL } from "node:url"

test("the static export contains the Text Motion entry page", async () => {
  const html = await readFile(new URL("../out/index.html", import.meta.url), "utf8")

  assert.match(html, /<html\b[^>]*\blang="en"/)
  assert.match(html, /<title>Text Motion<\/title>/)
  assert.match(html, /<main\b[^>]*>\s*<h1>Text Motion<\/h1>/)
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
