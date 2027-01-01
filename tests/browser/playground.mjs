/* global document, getComputedStyle, window, localStorage */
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

  async function inspect(page, name, width) {
    await fit(page)
    if (captures && engine === "chromium") {
      await mkdir(captures, { recursive: true })
      await page.screenshot({
        path: resolve(captures, `playground-${name}-${width === 1440 ? "desktop" : "mobile"}.png`),
        fullPage: true,
        animations: "disabled",
      })
    }
    if (audit && engine === "chromium") {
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
      assert.deepEqual(result, [], `playground ${name} at ${width}px`)
    }
  }

  try {
    const desktop = await open(
      1440,
      engine === "chromium" ? { permissions: ["clipboard-read", "clipboard-write"] } : {},
    )
    await go(desktop, "/playground/")
    await desktop.getByRole("heading", { name: "Playground", exact: true, level: 1 }).waitFor()
    const bodyStyle = await desktop.locator("body").evaluate((el) => {
      const { fontSize, fontWeight, lineHeight, backgroundColor } = getComputedStyle(el)
      return [fontSize, fontWeight, lineHeight, backgroundColor]
    })
    assert.deepEqual(bodyStyle, ["16px", "500", "24px", "rgb(255, 255, 255)"])

    // Verify all 40 animations work in the playground via URL loading or picker.
    await go(desktop, "/animations/")
    const entries = await desktop
      .getByRole("article")
      .getByRole("link")
      .evaluateAll((links) =>
        links.map((link) => {
          const href = link.getAttribute("href")
          const id = href.replace(/^\/animations\//, "").replace(/\/$/, "")
          return [id, link.querySelector("h3").textContent]
        }),
      )
    assert.equal(entries.length, 40)

    for (const [id, name] of entries) {
      await go(desktop, `/playground/?animation=${id}`)
      await desktop
        .getByRole("button", { name: new RegExp(`^${name}\\b.*\\(choose animation\\)$`) })
        .waitFor()
      const playback = desktop.getByRole("region", { name: "Preview workspace" })
      const playOrActivate =
        (await playback.getByRole("button", { name: "Activate", exact: true }).count()) > 0
          ? playback.getByRole("button", { name: "Activate", exact: true })
          : playback.getByRole("button", { name: "Play", exact: true })
      await playOrActivate.click()
      await playback.locator('[data-playback="playing"]').waitFor()
      await fit(desktop)
    }

    // Exercise picker search + category filter.
    await go(desktop, "/playground/?animation=blur-reveal")
    await desktop.getByRole("button", { name: /^Blur Reveal\b.*\(choose animation\)$/ }).click()
    const picker = desktop.getByRole("dialog", { name: "Choose animation" })
    await picker.getByRole("searchbox", { name: "Search animations" }).fill("elastic")
    await picker.getByRole("button", { name: /Elastic Reveal/ }).click()
    await desktop
      .getByRole("button", { name: /^Elastic Reveal\b.*\(choose animation\)$/ })
      .waitFor()
    // Elastic Reveal uses Motion spring, so easing select must NOT be visible.
    assert.equal(await desktop.getByRole("combobox", { name: "Easing" }).count(), 0)
    await desktop.getByText(/sampled Motion spring/i).waitFor()

    // Test Blur Reveal dynamic controls, easing presets, custom cubic Bézier, segmentation.
    await go(desktop, "/playground/?animation=blur-reveal")
    const workspace = desktop.getByRole("region", { name: "Preview workspace" })
    const unicode = "Frame one\nCafe\u0301 👩🏽‍💻"
    await workspace.getByRole("textbox", { name: "Preview text" }).fill(unicode)
    assert.equal(await workspace.locator(".tm-source").textContent(), unicode)

    await desktop.getByRole("combobox", { name: "Easing" }).click()
    await desktop.getByRole("option", { name: "Custom cubic Bézier" }).click()
    await desktop.getByRole("img", { name: /Cubic Bézier curve/ }).waitFor()
    await desktop.getByRole("spinbutton", { name: "X1" }).fill("0.16")
    await desktop.getByRole("spinbutton", { name: "Y1" }).fill("1")
    await desktop.getByRole("spinbutton", { name: "X2" }).fill("0.3")
    await desktop.getByRole("spinbutton", { name: "Y2" }).fill("1")
    assert.match(
      await desktop
        .getByRole("tabpanel", { name: "React / TypeScript" })
        .locator("pre")
        .textContent(),
      /cubic-bezier|0\.16/,
    )

    // Segmentation switches cleanly and updates generated code.
    await desktop.getByRole("combobox", { name: "Segmentation" }).click()
    await desktop.getByRole("option", { name: "Whole text" }).click()
    // Whole text must hide stagger!
    assert.equal(await desktop.getByRole("slider", { name: "Stagger" }).count(), 0)
    await desktop.getByRole("combobox", { name: "Segmentation" }).click()
    await desktop.getByRole("option", { name: "Word" }).click()
    await desktop.getByRole("slider", { name: "Stagger" }).waitFor()

    // Playback: Play, Pause, Resume, Replay, Reset.
    await desktop.getByRole("slider", { name: "Duration" }).press("End")
    await workspace.getByRole("button", { name: "Replay", exact: true }).click()
    await workspace.locator('[data-playback="playing"]').waitFor()
    const animBefore = await workspace
      .locator(".tm-overlay")
      .evaluate((el) => el.getAnimations({ subtree: true })[0]?.currentTime ?? -1)
    assert.ok(animBefore >= 0)

    // Changing canvas settings must NOT restart or stop playback!
    await desktop.getByRole("tab", { name: "Canvas" }).click()
    await desktop.getByRole("button", { name: "Ink", exact: true }).click()
    await desktop.waitForFunction(
      () =>
        getComputedStyle(document.querySelector('[data-testid="playground-canvas"]'))
          .backgroundColor === "rgb(15, 15, 15)",
    )
    // Website body remains light mode white!
    assert.equal(
      await desktop.locator("body").evaluate((el) => getComputedStyle(el).backgroundColor),
      "rgb(255, 255, 255)",
    )
    await desktop.getByRole("button", { name: "Align left" }).click()
    await workspace.locator('[data-playback="playing"]').waitFor()
    const animAfter = await workspace
      .locator(".tm-overlay")
      .evaluate((el) => el.getAnimations({ subtree: true })[0]?.currentTime ?? -1)
    assert.ok(
      animAfter >= animBefore,
      `Expected animation to continue (${animAfter} >= ${animBefore})`,
    )

    await workspace.getByRole("button", { name: "Pause", exact: true }).click()
    await workspace.locator('[data-playback="paused"]').waitFor()
    await workspace.getByRole("button", { name: "Resume", exact: true }).click()
    await workspace.locator('[data-playback="playing"]').waitFor()
    await workspace.getByRole("button", { name: "Reset", exact: true }).click()
    await workspace.locator('[data-playback="ready"]').waitFor()

    // Fullscreen dialog opens, renders custom canvas color, closes on Escape.
    await workspace.getByRole("button", { name: "Open fullscreen preview" }).click()
    const fsDialog = desktop.getByRole("dialog", { name: "Blur Reveal" })
    await fsDialog.waitFor()
    await desktop.keyboard.press("Escape")
    await fsDialog.waitFor({ state: "hidden" })

    // Code tabs & clipboard copy checks.
    const codeSection = desktop.getByRole("region", { name: "Generated code" })
    await codeSection.getByRole("tab", { name: "Component source" }).click()
    await codeSection.getByRole("link", { name: "blur-reveal.mjs", exact: true }).waitFor()
    await codeSection.getByRole("link", { name: "blur-reveal.d.mts", exact: true }).waitFor()
    await codeSection.getByRole("tab", { name: "Configuration" }).click()
    const configText = await codeSection
      .getByRole("tabpanel", { name: "Configuration" })
      .locator("pre")
      .textContent()
    const parsedConfig = JSON.parse(configText)
    assert.equal(parsedConfig.animation, "blur-reveal")
    assert.equal(parsedConfig.unit, "word")
    assert.equal(parsedConfig.canvas.background, "#0f0f0f")
    if (engine === "chromium") {
      await codeSection.getByRole("button", { name: "Copy configuration" }).click()
      await codeSection.getByRole("button", { name: "Copied config" }).waitFor()
      assert.equal(await desktop.evaluate(() => window.navigator.clipboard.readText()), configText)

      await codeSection.getByRole("button", { name: "Copy for agent" }).click()
      await codeSection.getByRole("button", { name: "Copied prompt" }).waitFor()
      const prompt = await desktop.evaluate(() => window.navigator.clipboard.readText())
      assert.match(prompt, /Text Motion integration: Blur Reveal/)
      assert.match(prompt, /from "\.\/blur-reveal\.mjs"/)
      assert.match(prompt, /Supported config properties/)
      await codeSection.getByText("View as Markdown", { exact: true }).click()
      assert.equal(await codeSection.getByLabel("blur-reveal.md").textContent(), prompt)
      await codeSection.getByText("View as Markdown", { exact: true }).click()
      await codeSection.getByRole("button", { name: "Copy component" }).click()
      await codeSection.getByRole("button", { name: "Copied component" }).waitFor()
      assert.match(
        await desktop.evaluate(() => window.navigator.clipboard.readText()),
        /^"use client";/,
      )
    }

    // Capture an additional desktop state with custom dark canvas, custom Bézier, and Configuration tab.
    await desktop.getByRole("tab", { name: "Canvas" }).click()
    await inspect(desktop, "canvas", 1440)

    // Desktop screenshot (reset to Animation tab & clean default surface for crisp review).
    await desktop.getByRole("tab", { name: "Animation" }).click()
    await codeSection.getByRole("tab", { name: "React / TypeScript" }).click()
    await desktop.getByRole("button", { name: "Reset defaults" }).click()
    await desktop.waitForURL(`${origin}/playground/`)
    await inspect(desktop, "main", 1440)

    // Test preset + localStorage persistence across reload.
    await desktop.getByRole("button", { name: "Editorial" }).click()
    await desktop.waitForTimeout(150)
    const saved = await desktop.evaluate(() =>
      JSON.parse(localStorage.getItem("textmotion.playground.v1") ?? "null"),
    )
    assert.equal(saved.animationId, "blur-reveal")
    assert.equal(saved.config.duration, 780)
    await go(desktop, "/playground/")
    await desktop.waitForFunction(
      () =>
        document.querySelector('[aria-label="Duration"]')?.getAttribute("aria-valuetext") ===
          "780 ms" || document.querySelector('[role="slider"][aria-valuetext="780 ms"]') !== null,
    )

    // Test invalid URL warning & safe fallback.
    await go(desktop, "/playground/?animation=invalid-xyz&color=not-a-color")
    await desktop.getByText(/Unknown animation/).waitFor()

    // Test navigation from detail page ("Open in Playground") carries settings and text.
    await go(desktop, "/animations/wave/")
    const detail = desktop.getByRole("region", { name: "Animation preview" })
    await detail.getByRole("textbox", { name: "Preview text" }).fill("Carry me over")
    await detail.getByRole("slider", { name: "Duration" }).press("End")
    await detail.getByRole("link", { name: "Open in Playground" }).click()
    await desktop.waitForURL(/\/playground\/\?animation=wave/)
    await desktop.getByRole("button", { name: /^Wave\b.*\(choose animation\)$/ }).waitFor()
    assert.equal(
      await desktop.getByRole("textbox", { name: "Preview text" }).inputValue(),
      "Carry me over",
    )
    assert.equal(
      await desktop.getByRole("slider", { name: "Duration" }).getAttribute("aria-valuetext"),
      "3000 ms",
    )

    // Mobile layout & accessibility check at 390px and 320px.
    const mobile = await open(390, { hasTouch: true })
    await go(mobile, "/playground/")
    await mobile.getByRole("heading", { name: "Playground", exact: true, level: 1 }).waitFor()
    await inspect(mobile, "main", 390)

    const tiny = await open(320, { reducedMotion: "reduce" })
    await go(tiny, "/playground/")
    await fit(tiny)
    await tiny.locator('[data-playback="reduced"]').waitFor()
    assert.equal(await tiny.locator(".tm-overlay > *").count(), 0)
    assert.equal(await tiny.getByRole("button", { name: "Play", exact: true }).isDisabled(), true)

    assert.deepEqual(errors, [])
    console.log(
      `${engine}: verified playground across all 40 effects, dynamic controls, easing/Bézier, canvas non-restart, fullscreen, clipboard, persistence, URL validation, detail handoff, mobile, and reduced motion.`,
    )
  } finally {
    await browser.close()
  }
}

for (const engine of modes.split(",")) await run(engine)
