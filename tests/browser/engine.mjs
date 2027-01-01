/* global document, window, getComputedStyle */
import assert from "node:assert/strict"
import console from "node:console"
import { mkdir } from "node:fs/promises"
import { extname, resolve } from "node:path"
import process from "node:process"
import { URL } from "node:url"

const { chromium } = await import(process.env.TEXTMOTION_PLAYWRIGHT ?? "playwright")
const browser = await chromium.launch({
  executablePath: process.env.TEXTMOTION_CHROMIUM,
  args: process.env.TEXTMOTION_CHROMIUM ? ["--single-process", "--no-zygote", "--disable-gpu"] : [],
})
const output = resolve("out")
const origin = "http://localhost:4173"
const errors = []
const screenshotDir = process.env.TEXTMOTION_SCREENSHOTS
const types = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".txt": "text/plain",
}

async function open(viewport, options = {}) {
  const context = await browser.newContext({ viewport, ...options })
  await context.route("**/*", async (route) => {
    const url = new URL(route.request().url())
    assert.equal(url.origin, origin)
    const path = resolve(
      output,
      "." + url.pathname + (url.pathname.endsWith("/") ? "index.html" : ""),
    )
    await route.fulfill({ path, contentType: types[extname(path)] })
  })
  const page = await context.newPage()
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  page.setDefaultTimeout(5000)
  await page.goto(`${origin}/engine-review/`, { waitUntil: "networkidle" })
  await page.evaluate(() => document.fonts.ready)
  return page
}

const article = (page, name) => page.getByRole("article", { name, exact: true })
const button = (scope, name) => scope.getByRole("button", { name, exact: true })
const status = (scope) => scope.getByRole("status")
const source = (scope) => scope.locator(".tm-source")
const overlay = (scope) => scope.locator(".tm-overlay")

const names = [
  "Soft Reveal",
  "Blur Reveal",
  "Typewriter",
  "Wave",
  "Character Scramble",
  "Elastic Reveal",
]

async function expectStatus(card, value) {
  await status(card)
    .and(card.locator(`[data-playback="${value}"]`))
    .waitFor()
}

async function ticker(card) {
  return overlay(card).evaluate((node) => node.getAnimations({ subtree: true })[0]?.currentTime)
}

async function assertFit(page) {
  assert.equal(
    await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    0,
  )
}

async function choose(card, label, item) {
  await card.getByRole("combobox", { name: label }).click()
  await card.page().getByRole("option", { name: item, exact: true }).click()
}

async function capture(page, name, options) {
  if (screenshotDir) await page.screenshot({ path: resolve(screenshotDir, name), ...options })
}

try {
  if (screenshotDir) await mkdir(screenshotDir, { recursive: true })
  const page = await open({ width: 1440, height: 1100 })
  await assertFit(page)
  await capture(page, "desktop.png", { fullPage: true })
  await page.keyboard.press("Tab")
  assert.equal(
    await page.evaluate(() => document.activeElement.textContent.trim()),
    "Skip to content",
  )
  await page.keyboard.press("Enter")
  assert.equal(await page.evaluate(() => document.activeElement.id), "main-content")

  const cards = names.map((name) => article(page, name))
  const [soft, blur, type, wave, scramble, elastic] = cards
  const sizes = await Promise.all(cards.map((card) => source(card).boundingBox()))
  await button(page, "Play all").click()
  const runs = await Promise.all(
    cards.map((card) =>
      overlay(card).evaluate((node) => node.getAnimations({ subtree: true }).length),
    ),
  )
  assert.ok(
    runs.every((count) => count > 0),
    `Each preview should animate, got ${runs}`,
  )
  assert.deepEqual(await Promise.all(cards.map((card) => source(card).boundingBox())), sizes)
  await button(page, "Pause all").click()
  await expectStatus(wave, "paused")
  const pausedAt = await ticker(wave)
  assert.equal(typeof pausedAt, "number")
  await button(wave, "Resume").click()
  await expectStatus(wave, "playing")
  await page.waitForFunction((time) => {
    const animation = document
      .querySelector("#wave-title")
      .closest("article")
      .getAnimations({ subtree: true })[0]
    return animation?.currentTime > time
  }, pausedAt)
  await expectStatus(soft, "paused")
  await button(soft, "Replay").click()
  await expectStatus(soft, "playing")
  await expectStatus(soft, "finished")
  assert.equal(await overlay(soft).locator("> *").count(), 0)
  for (const card of cards) await button(card, "Reset text and settings").click()
  assert.equal(await page.locator(".tm-overlay > *").count(), 0)
  console.log("Six effects, concurrent playback, pause, resume, replay, reset, and stable layout")

  await soft.locator("summary").click()
  await choose(soft, "Phase", "Exit")
  await button(soft, "Play").click()
  await expectStatus(soft, "finished")
  assert.equal(await source(soft).evaluate((node) => getComputedStyle(node).opacity), "0")
  assert.match(await soft.ariaSnapshot(), /Make room for stillness/)
  await button(soft, "Reset text and settings").click()
  assert.notEqual(await source(soft).evaluate((node) => getComputedStyle(node).opacity), "0")
  await choose(soft, "Trigger", "On view")
  await source(soft).scrollIntoViewIfNeeded()
  await expectStatus(soft, "finished")
  await choose(soft, "Trigger", "Manual")
  await soft.locator("summary").click()
  await button(scramble, "Activate preview").focus()
  await page.keyboard.press("Shift+Tab")
  await page.keyboard.press("Tab")
  assert.equal(
    await page.evaluate(() => document.activeElement.textContent.trim()),
    "Activate preview",
  )
  assert.equal(
    await button(scramble, "Activate preview").evaluate(
      (node) => getComputedStyle(node).outlineWidth,
    ),
    "2px",
  )
  await page.keyboard.press("Space")
  await expectStatus(scramble, "playing")
  assert.ok(await scramble.locator(".tm-decoy").count())
  await expectStatus(scramble, "finished")
  console.log("Exit, on-view trigger, and keyboard activation")

  await type.locator("summary").click()
  const multilingual = "👩🏽‍💻 Cafe\u0301\nनमस्ते،  שלום 🇵🇭"
  await type.getByRole("textbox", { name: "Preview text" }).fill(multilingual)
  await button(type, "Play").click()
  await expectStatus(type, "playing")
  assert.equal(await source(type).textContent(), multilingual)
  assert.equal(await overlay(type).getAttribute("aria-hidden"), "true")
  const selected = await source(type).evaluate((node) => {
    const range = document.createRange()
    range.selectNodeContents(node)
    const selection = window.getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    const text = selection.toString()
    return text
  })
  assert.equal(selected, multilingual)
  await source(type).and(type.locator("[data-selected]")).waitFor()
  assert.equal(await source(type).evaluate((node) => getComputedStyle(node).opacity), "1")
  await page.evaluate(() => window.getSelection().removeAllRanges())
  await type.getByRole("slider", { name: "Duration" }).press("End")
  await expectStatus(type, "ready")
  assert.equal(await overlay(type).locator("> *").count(), 0)
  assert.equal(
    await type.getByRole("slider", { name: "Duration" }).getAttribute("aria-valuetext"),
    "3000 ms",
  )
  await button(type, "Play").click()
  await expectStatus(type, "playing")
  const typewriterDuration = await overlay(type).evaluate(
    (node) => node.getAnimations({ subtree: true })[0].effect.getTiming().duration,
  )
  assert.ok(typewriterDuration >= 3000)
  assert.ok(typewriterDuration <= 3000 + ((await overlay(type).locator("> *").count()) - 1) * 62)
  const longText = "abcde ".repeat(33) + "👨‍👩‍👧‍👦"
  await type.getByRole("textbox", { name: "Preview text" }).fill(longText)
  await button(type, "Play").click()
  await expectStatus(type, "static")
  assert.equal(await source(type).textContent(), longText)
  assert.equal(await overlay(type).locator("> *").count(), 0)
  await button(type, "Reset text and settings").click()
  await type.locator("summary").click()
  console.log("Unicode, multiline selection, accessible source, and property-change cleanup")

  await wave.scrollIntoViewIfNeeded()
  await button(wave, "Play").click()
  await expectStatus(wave, "playing")
  await page.evaluate(() =>
    Object.defineProperty(document, "hidden", { configurable: true, value: true }),
  )
  await page.evaluate(() => document.dispatchEvent(new window.Event("visibilitychange")))
  await expectStatus(wave, "suspended")
  const hiddenAt = await ticker(wave)
  assert.equal(await ticker(wave), hiddenAt)
  await page.evaluate(() => {
    delete document.hidden
    document.dispatchEvent(new window.Event("visibilitychange"))
  })
  await expectStatus(wave, "playing")
  await page.setViewportSize({ width: 390, height: 650 })
  await page.evaluate(() => window.scrollTo(0, 0))
  await expectStatus(wave, "suspended")
  await wave.scrollIntoViewIfNeeded()
  await expectStatus(wave, "playing")
  await button(wave, "Pause").focus()
  await page.keyboard.press("Enter")
  assert.equal(
    await page.evaluate(() => document.activeElement.getAttribute("aria-label")),
    "Pause",
  )
  await page.evaluate(() => window.scrollTo(0, 0))
  await wave.scrollIntoViewIfNeeded()
  await expectStatus(wave, "paused")
  await button(wave, "Reset text and settings").click()
  console.log("Continuous visibility suspension and manual pause preservation")

  await page.setViewportSize({ width: 1440, height: 1100 })
  await blur.locator("summary").click()
  await blur
    .getByRole("textbox", { name: "Preview text" })
    .fill("A long phrase that wraps when the viewport gets narrower.\nمرحبا بالعالم 👩🏽‍💻")
  await blur.getByRole("slider", { name: "Duration" }).press("End")
  await button(blur, "Play").click()
  const rows = await overlay(blur).locator("> *").count()
  await page.waitForFunction(() => {
    const animation = document
      .querySelector("#blur-reveal-title")
      .closest("article")
      .getAnimations({ subtree: true })[0]
    return animation?.currentTime >= 80
  })
  const timeBeforeResize = await ticker(blur)
  await page.setViewportSize({ width: 320, height: 780 })
  await assertFit(page)
  await page.waitForFunction(
    (previous) =>
      document.querySelector("#blur-reveal-title").closest("article").querySelector(".tm-overlay")
        .children.length > previous,
    rows,
  )
  assert.ok((await ticker(blur)) >= timeBeforeResize)
  await button(page, "Simulate reduced motion").click()
  for (const card of cards) await expectStatus(card, "reduced")
  assert.equal(await page.locator(".tm-overlay > *").count(), 0)
  await button(page, "Simulate reduced motion").click()
  await expectStatus(blur, "ready")
  await page.emulateMedia({ reducedMotion: "reduce" })
  for (const card of cards) await expectStatus(card, "reduced")
  await page.emulateMedia({ reducedMotion: "no-preference" })
  await button(elastic, "Play").click()
  await expectStatus(elastic, "playing")
  const springFrames = await overlay(elastic).evaluate((node) =>
    node.getAnimations({ subtree: true })[0].effect.getKeyframes(),
  )
  assert.equal(springFrames.length, 31)
  assert.ok(springFrames.some((frame) => parseFloat(frame.transform.split("scale(")[1]) > 1))
  await expectStatus(elastic, "finished")
  console.log("Responsive visual lines, reduced motion, and Motion spring keyframes")

  await wave.scrollIntoViewIfNeeded()
  await button(wave, "Play").click()
  await expectStatus(wave, "playing")
  await overlay(wave).evaluate((node) => {
    window.reviewAnimation = node.getAnimations({ subtree: true })[0]
  })
  await page.locator("header").getByRole("link", { name: "Design system" }).click()
  await page.getByRole("heading", { name: "Design system", exact: true }).waitFor()
  assert.equal(await page.evaluate(() => window.reviewAnimation?.playState), "idle")
  console.log("Navigation cancels the running animation on unmount")

  const mobile = await open(
    { width: 390, height: 930 },
    { isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  )
  await assertFit(mobile)
  await capture(mobile, "mobile.png")
  const mobileType = article(mobile, "Typewriter")
  await mobileType.locator("summary").click()
  await mobileType.scrollIntoViewIfNeeded()
  if (screenshotDir) await mobileType.screenshot({ path: resolve(screenshotDir, "settings.png") })

  const raw = await open({ width: 320, height: 780 }, { javaScriptEnabled: false })
  await assertFit(raw)
  assert.equal(await raw.locator(".tm-source").count(), 6)
  assert.equal(await raw.locator(".tm-overlay > *").count(), 0)
  assert.deepEqual(errors, [])
  console.log(
    "320px, 390px, and 1440px layouts, static no-JavaScript text, and clean browser console",
  )
} finally {
  await browser.close()
}
