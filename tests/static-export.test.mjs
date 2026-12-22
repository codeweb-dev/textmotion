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
