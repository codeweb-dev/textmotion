/* global document, window, getComputedStyle */
import assert from "node:assert/strict"
import console from "node:console"
import { mkdir } from "node:fs/promises"
import { extname, resolve } from "node:path"
import process from "node:process"
import { URL } from "node:url"

const playwright = await import(process.env.TEXTMOTION_PLAYWRIGHT ?? "playwright")
const names = (process.env.TEXTMOTION_BROWSERS ?? "chromium").split(",")
const origin = "http://localhost:4173"
const types = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".txt": "text/plain",
}
const captures = process.env.TEXTMOTION_SCREENSHOTS
const multilingual = "office Cafe\u0301 👩🏽‍💻\nمرحبا नमस्ते 🇵🇭"

const card = (page, name) => page.getByRole("article", { name, exact: true })
const action = (scope, name) => scope.getByRole("button", { name, exact: true })
const source = (scope) => scope.locator(".tm-source")
const overlay = (scope) => scope.locator(".tm-overlay")

async function status(scope, value) {
  await scope.locator(`[data-playback="${value}"]`).waitFor()
}

async function start(scope) {
  await source(scope).scrollIntoViewIfNeeded()
  await action(scope, "Replay").click()
  await status(scope, "playing")
}

async function fit(page) {
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth),
    await page.evaluate(() => window.innerWidth),
  )
}

async function configure(scope, name, key) {
  await scope.getByText("Settings", { exact: true }).click()
  await scope.getByRole("slider", { name }).press(key)
}

async function run(engine) {
  const executablePath = engine === "chromium" ? process.env.TEXTMOTION_CHROMIUM : undefined
  const browser = await playwright[engine].launch({
    executablePath,
    args: executablePath ? ["--single-process", "--no-zygote", "--disable-gpu"] : [],
  })
  const errors = []
  const screenshots = engine === "chromium" && captures
  async function open(viewport, options = {}) {
    const context = await browser.newContext({ viewport, ...options })
    await context.route("**/*", async (route) => {
      const url = new URL(route.request().url())
      assert.equal(url.origin, origin)
      const file = resolve(
        "out",
        "." + url.pathname + (url.pathname.endsWith("/") ? "index.html" : ""),
      )
      await route.fulfill({ path: file, contentType: types[extname(file)] })
    })
    const page = await context.newPage()
    page.on("pageerror", (error) => errors.push(error.message))
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text())
    })
    page.setDefaultTimeout(5000)
    await page.goto(`${origin}/animation-review/`, { waitUntil: "networkidle" })
    await page.evaluate(() => document.fonts.ready)
    return page
  }

  try {
    const page = await open({ width: 1440, height: 1160 })
    const entries = await page.getByRole("article").getByRole("heading").allTextContents()
    assert.equal(new Set(entries).size, 40)
    await fit(page)
    if (screenshots) {
      await mkdir(screenshots, { recursive: true })
      await page.screenshot({ path: resolve(screenshots, "desktop.png") })
    }

    if (engine === "webkit") await page.getByRole("link", { name: "Skip to content" }).focus()
    else await page.keyboard.press("Tab")
    assert.equal(
      await page.evaluate(() => document.activeElement.textContent.trim()),
      "Skip to content",
    )
    await page.keyboard.press("Enter")
    assert.equal(await page.evaluate(() => document.activeElement.id), "main-content")

    const search = page.getByRole("searchbox", { name: "Search animations" })
    const preview = page.getByRole("textbox", { name: "Shared preview text" })
    await action(page, "Typing").click()
    assert.equal(await page.getByRole("article").count(), 6)
    await search.fill("soft reveal")
    await page.getByText("No animations match.", { exact: false }).waitFor()
    await action(page, "All").click()
    assert.equal(await page.getByRole("article").count(), 1)
    await search.fill("")
    await preview.fill(multilingual)
    assert.deepEqual(
      await page.locator(".tm-source").allTextContents(),
      Array(40).fill(multilingual),
    )

    for (const name of entries) {
      const item = card(page, name)
      try {
        const initial = await source(item).boundingBox()
        await start(item)
        assert.equal(await source(item).textContent(), multilingual)
        assert.equal(await overlay(item).getAttribute("aria-hidden"), "true")
        const active = await source(item).boundingBox()
        assert.deepEqual([active.width, active.height], [initial.width, initial.height])
        const signature = await overlay(item).evaluate((node) => {
          const animations = node.getAnimations({ subtree: true })
          return animations.map((animation) => {
            const timing = animation.effect.getTiming()
            const frames = animation.effect.getKeyframes()
            animation.pause()
            animation.currentTime = timing.delay + Number(timing.duration) * 0.38
            return {
              frames: frames.length,
              time: Number(animation.currentTime),
              duration: timing.duration,
            }
          })
        })
        assert.ok(
          signature.length > 0 &&
            signature.every(({ frames, duration, time }) => frames > 1 && time > 0 && duration > 0),
        )
        if (name === "Line Reveal") {
          assert.ok(
            await overlay(item).evaluate((node) =>
              node
                .getAnimations({ subtree: true })
                .some((animation) =>
                  animation.effect.getKeyframes().some((frame) => frame.clipPath),
                ),
            ),
          )
        }
        await action(item, "Replay").click()
        await status(item, "playing")
        await overlay(item).evaluate((node) => {
          for (const animation of node.getAnimations({ subtree: true })) {
            if (!Number.isFinite(animation.effect.getTiming().iterations))
              animation.effect.updateTiming({ iterations: 1 })
            animation.finish()
          }
        })
        await status(item, "finished")
        assert.equal(await overlay(item).locator("> *").count(), 0)
        assert.equal(await source(item).evaluate((node) => getComputedStyle(node).opacity), "1")
        if (name === "Wave") {
          await item.getByText("Source code", { exact: true }).click()
          await item.getByLabel("wave.ts", { exact: true }).waitFor()
          await item.getByLabel("wave.css", { exact: true }).waitFor()
          assert.match(
            await item.getByLabel("wave.ts", { exact: true }).textContent(),
            /export const wave/,
          )
          await item.getByText("Source code", { exact: true }).click()
        }
      } catch (error) {
        throw new Error(`${engine}: ${name}: ${error.message}`, { cause: error })
      }
    }
    console.log(
      `${engine} ${browser.version()}: all 40 effects individually start, seek, replay, preserve Unicode and layout, and restore static text`,
    )

    await preview.fill("")
    const soft = card(page, "Soft Reveal")
    const blur = card(page, "Blur Reveal")
    await configure(soft, "Duration", "End")
    await soft.getByRole("slider", { name: "Speed" }).press("Home")
    await soft.getByRole("slider", { name: "Delay" }).press("ArrowRight")
    await soft.getByRole("slider", { name: "Repeat" }).press("ArrowRight")
    await soft.getByRole("slider", { name: "Intensity" }).press("End")
    for (const [label, choice] of [
      ["Direction", "Reverse"],
      ["Easing", "Linear"],
    ]) {
      await soft.getByRole("combobox", { name: label }).click()
      await page.getByRole("option", { name: choice, exact: true }).click()
    }
    await soft.getByText("Settings", { exact: true }).click()
    await start(soft)
    await start(blur)
    await status(soft, "playing")
    await status(blur, "playing")
    const result = await overlay(soft).evaluate((node) => {
      const [run] = node.getAnimations({ subtree: true })
      return [
        run.effect.getTiming().duration,
        run.effect.getTiming().delay,
        run.effect.getTiming().iterations,
        run.playbackRate,
        run.effect.getKeyframes()[0].transform,
        run.effect.getKeyframes()[0].easing,
      ]
    })
    assert.deepEqual(result, [3000, 10, 2, 0.25, "translateY(-16px) scale(0.985)", "linear"])
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    await status(soft, "suspended")
    const now = await overlay(soft).evaluate(async (node) => {
      const [run] = node.getAnimations({ subtree: true })
      await run.ready
      return run.currentTime
    })
    assert.equal(
      await overlay(soft).evaluate((node) => node.getAnimations({ subtree: true })[0].currentTime),
      now,
    )
    await source(soft).scrollIntoViewIfNeeded()
    await status(soft, "playing")
    await action(soft, "Pause").focus()
    await page.keyboard.press("Enter")
    await status(soft, "paused")

    const morph = card(page, "Word Morph")
    await morph.getByText("Settings", { exact: true }).click()
    await morph.getByRole("textbox", { name: "Starting text" }).fill("A draft\n👩🏽‍💻")
    await morph.getByText("Settings", { exact: true }).click()
    await start(morph)
    assert.match(await overlay(morph).textContent(), /A draft\n👩🏽‍💻/)
    assert.doesNotMatch(await morph.ariaSnapshot(), /A draft/)
    assert.ok(await overlay(morph).locator(".tm-morph-cell").count())
    const longMorphText = "A long sentence. ".repeat(12)
    await preview.fill(longMorphText)
    await start(morph)
    assert.equal(await overlay(morph).locator(".tm-morph-cell").count(), 0)
    assert.equal(await overlay(morph).locator(".tm-morph-target").textContent(), longMorphText)

    const writer = card(page, "Typewriter")
    await preview.fill("office")
    await start(writer)
    assert.ok((await overlay(writer).locator(".tm-fragment").count()) < 6)
    assert.ok(await overlay(writer).locator(".tm-cursor").count())
    const terminal = card(page, "Terminal")
    await preview.fill("sync 42")
    await start(terminal)
    assert.ok((await overlay(terminal).locator(".tm-cursor").count()) > 3)
    const decoder = card(page, "Decoder")
    await preview.fill("Decode 42")
    await start(decoder)
    assert.ok(await overlay(decoder).locator(".tm-decoy").count())
    assert.ok(
      await overlay(decoder).evaluate(
        (node) =>
          new Set([...node.querySelectorAll(".tm-decoy")].map((item) => item.textContent)).size > 1,
      ),
    )
    const slot = card(page, "Slot Text")
    await preview.fill("08:42")
    await start(slot)
    assert.ok(await overlay(slot).locator(".tm-slot-reel").count())
    assert.match(await overlay(slot).locator(".tm-slot-reel").first().textContent(), /\n/)
    await preview.fill("MMMM\nMMMM")
    await start(writer)
    const rowGap = await overlay(writer).evaluate((node) => {
      const boxes = [...node.querySelectorAll(".tm-fragment")].map((fragment) => {
        const { top, bottom } = fragment.getBoundingClientRect()
        const values = getComputedStyle(fragment.firstElementChild)
          .clipPath.match(/-?[\d.]+px/g)
          .map(parseFloat)
        return { top, cutTop: top + values[0], cutBottom: bottom - (values[2] ?? values[0]) }
      })
      const currentRow = boxes.filter(({ top }) => top === boxes[0].top)
      const nextRow = boxes.filter(({ top }) => top > boxes[0].top)
      return (
        Math.min(...nextRow.map(({ cutTop }) => cutTop)) -
        Math.max(...currentRow.map(({ cutBottom }) => cutBottom))
      )
    })
    assert.ok(rowGap >= -0.1, "The adjacent rows should never show duplicate glyph ink")
    await preview.fill("abcde ".repeat(33) + "👨‍👩‍👧‍👦")
    await source(writer).scrollIntoViewIfNeeded()
    await action(writer, "Replay").click()
    await status(writer, "static")
    assert.equal(await overlay(writer).locator("> *").count(), 0)
    await preview.fill("")
    await page.evaluate(() => window.scrollTo(0, 0))
    const sweep = card(page, "Color Sweep")
    await action(sweep, "Replay").evaluate((button) => button.click())
    await status(sweep, "suspended")
    assert.equal(await overlay(sweep).locator("> *").count(), 0)
    await source(sweep).scrollIntoViewIfNeeded()
    await status(sweep, "playing")
    await page.emulateMedia({ reducedMotion: "reduce" })
    await page.waitForFunction(
      () => document.querySelectorAll('[data-playback="reduced"]').length === 40,
    )
    assert.equal(await page.locator(".tm-overlay > *").count(), 0)
    await page.emulateMedia({ reducedMotion: "no-preference" })
    console.log(
      `${engine}: controls, simultaneous playback, off-screen suspension, keyboard pause, ligatures, long-text fallback and reduced motion`,
    )

    const mobile = await open({ width: 390, height: 900 }, { hasTouch: true, deviceScaleFactor: 2 })
    await fit(mobile)
    if (screenshots) await mobile.screenshot({ path: resolve(screenshots, "mobile.png") })
    await mobile.getByRole("combobox", { name: "Category" }).click()
    await mobile.getByRole("option", { name: "Visual effects" }).click()
    const shimmer = card(mobile, "Shimmer")
    await shimmer.getByText("Settings", { exact: true }).click()
    await shimmer.getByText("Source code", { exact: true }).click()
    await shimmer.getByLabel("shimmer.ts", { exact: true }).waitFor()
    await fit(mobile)
    if (screenshots)
      await shimmer.screenshot({ path: resolve(screenshots, "settings-and-source.png") })
    await mobile.setViewportSize({ width: 320, height: 780 })
    await fit(mobile)
    const raw = await open({ width: 320, height: 780 }, { javaScriptEnabled: false })
    await fit(raw)
    assert.equal(await raw.locator(".tm-source").count(), 40)
    assert.equal(await raw.locator(".tm-overlay > *").count(), 0)
    assert.deepEqual(errors, [])
    console.log(
      `${engine}: 320px, 390px and 1440px layouts, settings and source, no-JavaScript export and clean console`,
    )
  } finally {
    await browser.close()
  }
}

for (const engine of names) await run(engine)
