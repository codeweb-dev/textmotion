/* global document, getComputedStyle, window, HTMLMediaElement */
import assert from "node:assert/strict"
import console from "node:console"
import { mkdir } from "node:fs/promises"
import { extname, resolve } from "node:path"
import process from "node:process"
import { URL } from "node:url"

const playwright = await import(process.env.TEXTMOTION_PLAYWRIGHT ?? "playwright")
const origin = "http://localhost:4173"
const captures = process.env.TEXTMOTION_SCREENSHOTS
const audit = process.env.TEXTMOTION_AXE
const modes = process.env.TEXTMOTION_BROWSERS ?? "chromium"
const types = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".mjs": "text/javascript",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".txt": "text/plain",
  ".wav": "audio/wav",
}

async function fit(page) {
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    await page.evaluate(() => window.innerWidth),
    page.url(),
  )
}

async function playing(scope) {
  await scope.locator('[data-playback="playing"]').first().waitFor()
}

async function run(engine) {
  const executablePath = engine === "chromium" ? process.env.TEXTMOTION_CHROMIUM : undefined
  const browser = await playwright[engine].launch({ executablePath })
  const errors = []

  async function open(width, options = {}) {
    const context = await browser.newContext({
      viewport: { width, height: width < 640 ? 900 : 1080 },
      ...options,
    })
    await context.route(`${origin}/**`, async (route) => {
      const pathname = decodeURIComponent(new URL(route.request().url()).pathname)
      const path = resolve("out", "." + pathname + (pathname.endsWith("/") ? "index.html" : ""))
      try {
        await route.fulfill({ path, contentType: types[extname(path)] })
      } catch (error) {
        if (error.code !== "ENOENT") throw error
        await route.fulfill({
          status: 404,
          path: resolve("out/404.html"),
          contentType: "text/html",
        })
      }
    })
    const page = await context.newPage()
    page.on("pageerror", (error) => errors.push(error.message))
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text())
    })
    page.setDefaultTimeout(7000)
    return page
  }

  async function go(page, path) {
    const response = await page.goto(origin + path)
    assert.equal(response?.status(), 200, path)
    await page.evaluate(() => document.fonts.ready)
  }

  async function inspect(page, name, width, fullPage) {
    await fit(page)
    if (captures && engine === "chromium") {
      await mkdir(captures, { recursive: true })
      await page.screenshot({
        path: resolve(captures, `${name}-${width === 1440 ? "desktop" : "mobile"}.png`),
        fullPage,
        animations: "disabled",
      })
    }
    if (audit && engine === "chromium") {
      await page.emulateMedia({ reducedMotion: "reduce" })
      await page.locator(".tm-source[data-animated]").first().waitFor({ state: "detached" })
      await page.addScriptTag({ path: audit })
      const result = await page.evaluate(async () => {
        const { violations } = await window.axe.run({
          runOnly: {
            type: "tag",
            values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
          },
        })
        return violations.map(({ id, nodes }) => ({
          id,
          targets: nodes.map(({ target }) => target),
        }))
      })
      await page.emulateMedia({ reducedMotion: "no-preference" })
      assert.deepEqual(result, [], `${name} at ${width}px`)
    }
  }

  try {
    const desktop = await open(
      1440,
      engine === "chromium" ? { permissions: ["clipboard-read", "clipboard-write"] } : {},
    )
    await desktop.addInitScript(() => {
      window.cues = []
      HTMLMediaElement.prototype.play = function () {
        window.cues.push(new URL(this.src).pathname)
        return Promise.resolve()
      }
      HTMLMediaElement.prototype.pause = function () {
        window.cues.push("pause")
      }
    })
    await go(desktop, "/")
    await desktop.getByRole("heading", { name: "Words in motion.", exact: true }).waitFor()
    const styles = await desktop.locator("h1").evaluate((element) => {
      const { fontSize, fontWeight, lineHeight, fontFamily } = getComputedStyle(element)
      return [fontSize, fontWeight, lineHeight, /geistsans/i.test(fontFamily)]
    })
    assert.deepEqual(styles, ["16px", "600", "24px", true])
    if (engine === "webkit") await desktop.getByRole("link", { name: "Skip to content" }).focus()
    else await desktop.keyboard.press("Tab")
    assert.equal(
      await desktop.evaluate(() => document.activeElement.textContent.trim()),
      "Skip to content",
    )
    await desktop.keyboard.press("Enter")
    assert.equal(await desktop.evaluate(() => document.activeElement.id), "main-content")
    await desktop.locator("h1").click()
    const hero = desktop.getByRole("region", { name: "Words in motion." })
    await hero.getByRole("button", { name: "Typewriter" }).press("Space")
    await playing(hero)
    assert.equal(
      await hero.getByRole("button", { name: "Typewriter" }).getAttribute("aria-pressed"),
      "true",
    )
    assert.deepEqual(await desktop.evaluate(() => window.cues), [])
    const sound = desktop.getByRole("button", { name: "Interaction sounds" })
    await sound.press("Space")
    await hero.getByRole("button", { name: "Replay", exact: true }).press("Enter")
    assert.equal(await desktop.evaluate(() => window.cues.at(-1)), "/sounds/pop.wav")
    await sound.click()
    assert.equal(await sound.getAttribute("aria-pressed"), "false")
    await hero.getByRole("button", { name: "Soft Reveal" }).click()
    await hero.locator('[data-playback="finished"]').waitFor()
    await desktop.locator("h1").click()
    const featured = desktop.getByRole("article").getByRole("link")
    assert.equal(await featured.count(), 4)
    for (const link of await featured.all()) {
      const title = await link.locator("h3").textContent()
      const preview = await link.locator(".tm-source").textContent()
      assert.ok(await link.and(desktop.getByRole("link", { name: title })).count())
      assert.ok(await link.and(desktop.getByRole("link", { name: preview })).count())
    }
    await inspect(desktop, "home", 1440, true)
    assert.equal(
      await desktop
        .getByRole("navigation", { name: "Main navigation" })
        .getByRole("link", { name: "GitHub" })
        .getAttribute("href"),
      "https://github.com/codeweb-dev/textmotion",
    )

    await desktop.getByRole("link", { name: "Typing 6 animations" }).click()
    await desktop.waitForURL("**/animations/#typing")
    const filters = desktop.getByRole("group", { name: "Animation categories" })
    const search = desktop.getByRole("searchbox", { name: "Search animations" })
    const results = desktop.getByRole("status")
    await results.getByText("6 animations", { exact: true }).waitFor()
    const counts = {
      All: 40,
      Reveal: 8,
      Typing: 6,
      Motion: 7,
      Distortion: 7,
      Transformation: 6,
      "Visual effects": 6,
    }
    for (const [category, count] of Object.entries(counts)) {
      await filters.getByRole("button", { name: category, exact: true }).click()
      await results.getByText(`${count} animations`, { exact: true }).waitFor()
      assert.equal(await desktop.getByRole("article").count(), count)
    }
    await filters.getByRole("button", { name: "Typing", exact: true }).click()
    await search.fill(" soft reveal ")
    await desktop.getByText("No animations match your search.").waitFor()
    await filters.getByRole("button", { name: "All", exact: true }).press("Enter")
    await results.getByText("1 animation", { exact: true }).waitFor()
    await search.fill("")
    await results.getByText("40 animations", { exact: true }).waitFor()
    const entries = await desktop
      .getByRole("article")
      .getByRole("link")
      .evaluateAll((links) =>
        links.map((link) => [link.getAttribute("href"), link.querySelector("h3").textContent]),
      )
    assert.equal(entries.length, 40)
    await go(desktop, "/animations/")
    const lastCard = desktop.getByRole("article").last()
    assert.equal(await lastCard.getAttribute("data-playback"), "ready")
    assert.ok(
      (await desktop.locator('[data-playback="playing"]').count()) < entries.length,
      "only viewport previews may start",
    )
    await inspect(desktop, "library", 1440, false)

    for (const [, name] of entries) {
      const card = desktop.getByRole("article", { name, exact: true })
      await card.getByRole("button", { name: `Replay ${name}`, exact: true }).click()
      await card.and(desktop.locator('[data-playback="playing"]')).waitFor()
    }

    const first = desktop.getByRole("article", { name: "Soft Reveal", exact: true })
    await first.getByRole("link", { name: "Soft Reveal" }).press("Enter")
    await desktop.waitForURL("**/animations/soft-reveal/")
    await desktop.getByRole("heading", { name: "Soft Reveal", exact: true, level: 1 }).waitFor()
    await desktop.waitForFunction(() => document.activeElement.id === "main-content")
    await desktop.getByRole("link", { name: "All animations", exact: true }).click()
    await desktop.waitForURL("**/animations/")
    await desktop
      .getByRole("navigation", { name: "Main navigation" })
      .getByRole("link", { name: "Home", exact: true })
      .click()
    await desktop.waitForURL(`${origin}/`)

    for (const [url, name] of entries) {
      await go(desktop, url)
      await desktop.getByRole("heading", { name, exact: true, level: 1 }).waitFor()
      const preview = desktop.getByRole("region", { name: "Animation preview" })
      await preview.getByRole("button", { name: "Replay", exact: true }).click()
      await playing(preview)
      await fit(desktop)
    }

    await go(desktop, "/animations/wave/")
    const detail = desktop.getByRole("region", { name: "Animation preview" })
    const copy = desktop.getByRole("region", { name: "Integration" })
    if (engine === "chromium") {
      await copy.getByRole("button", { name: "Copy usage", exact: true }).click()
      await copy.getByRole("button", { name: "Copied usage", exact: true }).waitFor()
      assert.match(
        await desktop.evaluate(() => window.navigator.clipboard.readText()),
        /from "\.\/wave\.mjs"/,
      )
    }
    const source = copy.getByRole("tabpanel", { name: "Component source" })
    await copy.getByRole("tab", { name: "Component source" }).click()
    const stylesheet = source.locator("summary").filter({ hasText: "wave.css" })
    await stylesheet.click()
    assert.match(await source.locator("details[open] pre").textContent(), /@keyframes/)
    if (engine === "chromium") {
      await source
        .locator("details[open]")
        .getByRole("button", { name: "Copy", exact: true })
        .click()
      await source
        .locator("details[open]")
        .getByRole("button", { name: "Copied", exact: true })
        .waitFor()
      assert.match(
        await desktop.evaluate(() => window.navigator.clipboard.readText()),
        /@keyframes/,
      )
    }
    await stylesheet.click()
    const unicode = "Cafe\u0301 👩🏽‍💻\nمرحبا नमस्ते 🇵🇭"
    await detail.getByRole("textbox", { name: "Preview text" }).fill(unicode)
    assert.equal(await detail.locator(".tm-source").textContent(), unicode)
    const duration = detail.getByRole("slider", { name: "Duration" })
    await duration.press("End")
    assert.equal(await duration.getAttribute("aria-valuetext"), "3000 ms")
    await detail.locator(".tm-source").scrollIntoViewIfNeeded()
    await detail.getByRole("button", { name: "Replay", exact: true }).click()
    await playing(detail)
    await desktop.getByRole("contentinfo").scrollIntoViewIfNeeded()
    await detail.locator('[data-playback="suspended"]').waitFor()
    assert.ok(
      await detail
        .locator(".tm-overlay")
        .evaluate((node) =>
          node
            .getAnimations({ subtree: true })
            .every((animation) => animation.playState === "paused"),
        ),
    )
    await detail.locator(".tm-source").scrollIntoViewIfNeeded()
    await playing(detail)

    await go(desktop, "/animations/blur-reveal/")
    await inspect(desktop, "detail", 1440, true)
    const related = desktop.getByRole("region", { name: "Related animations" })
    const relatedLink = related.getByRole("link").first()
    const relatedUrl = await relatedLink.getAttribute("href")
    await relatedLink.click()
    await desktop.waitForURL(origin + relatedUrl)

    const mobile = await open(390, { hasTouch: true })
    await go(mobile, "/")
    await inspect(mobile, "home", 390, true)
    const menu = mobile.getByRole("button", { name: "Navigation menu" })
    await menu.press("Enter")
    const mobileLinks = mobile.getByRole("dialog", { name: "Navigation menu" })
    await mobileLinks.getByRole("link", { name: "Animations", exact: true }).waitFor()
    await mobile.keyboard.press("Escape")
    assert.equal(await menu.getAttribute("aria-expanded"), "false")
    await mobile.waitForFunction(
      () => document.activeElement.getAttribute("aria-label") === "Navigation menu",
    )
    await menu.click()
    await mobileLinks.getByRole("link", { name: "Animations", exact: true }).click()
    await mobile.waitForURL("**/animations/")
    await inspect(mobile, "library", 390, false)
    const mobileFilters = mobile.getByRole("group", { name: "Animation categories" })
    assert.ok(await mobileFilters.evaluate((element) => element.scrollWidth > element.clientWidth))
    await mobileFilters.getByRole("button", { name: "Visual effects" }).focus()
    assert.ok(await mobileFilters.evaluate((element) => element.scrollLeft > 0))
    await mobile.keyboard.press("Enter")
    await mobile.getByRole("status").getByText("6 animations", { exact: true }).waitFor()
    await go(mobile, "/animations/blur-reveal/")
    await inspect(mobile, "detail", 390, true)

    const reduced = await open(320, { reducedMotion: "reduce" })
    for (const path of ["/", "/animations/", "/animations/wave/"]) {
      await go(reduced, path)
      await fit(reduced)
      await reduced.locator('[data-playback="reduced"]').first().waitFor()
      assert.equal(await reduced.locator(".tm-overlay > *").count(), 0)
      assert.equal(
        await reduced
          .getByRole("button", { name: /Replay/ })
          .first()
          .isDisabled(),
        true,
      )
    }

    const tablet = await open(768, { javaScriptEnabled: false })
    for (const path of ["/", "/animations/", "/animations/blur-reveal/"]) {
      await go(tablet, path)
      await fit(tablet)
      assert.ok(await tablet.locator(".tm-source").first().isVisible())
      assert.ok(
        await tablet
          .getByRole("navigation", { name: "Main navigation" })
          .getByRole("link", { name: "Animations" })
          .isVisible(),
      )
    }
    assert.deepEqual(errors, [])
    console.log(
      `${engine}: verified public pages, all 40 detail routes and replays, filters, navigation, source, sound, and responsive layouts.`,
    )
  } finally {
    await browser.close()
  }
}

for (const engine of modes.split(",")) await run(engine)
