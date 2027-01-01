/* global fetch, AbortSignal */
import assert from "node:assert/strict"
import { spawn, spawnSync } from "node:child_process"
import console from "node:console"
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises"
import { once } from "node:events"
import { registerHooks } from "node:module"
import os from "node:os"
import { extname, join, resolve } from "node:path"
import process from "node:process"
import { setTimeout } from "node:timers/promises"
import { pathToFileURL, URL } from "node:url"
import { build } from "esbuild"
import ts from "typescript"

const root = resolve(".")
const workspace = await mkdtemp(join(os.tmpdir(), "textmotion-consumers-"))
const fixture = join(root, "tests/integration/fixtures")
const pnpm = process.env.TEXTMOTION_PNPM ?? process.env.npm_execpath ?? "pnpm"
const pinned = pnpm.endsWith(".mjs") || pnpm.endsWith(".cjs")
const store = process.env.TEXTMOTION_TEST_STORE
const message = "Cafe\u0301 👩🏽‍💻\nمرحبا 🇵🇭"
const generated = join(root, "public/integrations")

function run(command, args, cwd = root, capture = false) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
    stdio: capture ? ["ignore", "pipe", "inherit"] : "inherit",
  })
  if (result.error) throw result.error
  assert.equal(result.status, 0, `${command} ${args.join(" ")}`)
  return result.stdout
}

function pm(args, cwd, capture) {
  return pinned
    ? run(process.execPath, [pnpm, ...args], cwd, capture)
    : run(pnpm, args, cwd, capture)
}

async function write(path, value) {
  await mkdir(resolve(path, ".."), { recursive: true })
  await writeFile(path, value)
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (context.parentURL?.includes("/src/lib/") && specifier.startsWith(".")) {
      if (specifier.endsWith(".css")) return { url: "data:text/javascript,", shortCircuit: true }
      if (!extname(specifier)) {
        return { url: new URL(`${specifier}.ts`, context.parentURL).href, shortCircuit: true }
      }
    }
    return nextResolve(specifier, context)
  },
})
const { animationDefinitions } = await import("../../src/lib/animation/definitions.ts")
const { generateReactExample, generateVanillaExample } =
  await import("../../src/lib/integration.ts")

async function pack(kind) {
  const entry = JSON.parse(
    pm(
      ["--filter", `@textmotion/${kind}`, "pack", "--pack-destination", workspace, "--json"],
      root,
      true,
    ),
  )
  const manifest = JSON.parse(
    run("tar", ["-xOf", entry.filename, "package/package.json"], root, true),
  )
  assert.equal(manifest.private, true)
  assert.doesNotMatch(JSON.stringify(manifest), /workspace:/)
  assert.ok(entry.files.some(({ path }) => path === "README.md"))
  assert.ok(entry.files.some(({ path }) => path === "LICENSE"))
  assert.equal(entry.files.filter(({ path }) => /^dist\/effects\/.*\.d\.ts$/.test(path)).length, 40)
  assert.ok(
    entry.files.every(({ path }) => /^(dist\/|package\.json$|LICENSE$|README\.md$)/.test(path)),
  )
  if (kind === "react") {
    assert.deepEqual(manifest.peerDependencies, { "@textmotion/core": "^0.1.0", react: "^19.0.0" })
  }
  console.log(`Packed ${entry.name}: ${entry.files.length} files, ${entry.size} bytes.`)
  return entry.filename
}

async function consumer(name, core, react) {
  const directory = join(workspace, name)
  await mkdir(directory)
  await cp(join(fixture, "common"), directory, { recursive: true })
  await cp(join(fixture, name), directory, { recursive: true })
  const install = {
    name: `textmotion-${name}-consumer`,
    private: true,
    type: "module",
    dependencies: {
      "@textmotion/core": `file:${core}`,
      "@textmotion/react": `file:${react}`,
      react: "19.3.1",
      "react-dom": "19.3.1",
      ...(name === "next" ? { next: "16.5.1" } : { vite: "8.4.2" }),
    },
    devDependencies: {
      "@types/node": "22.20.8",
      "@types/react": "19.3.3",
      "@types/react-dom": "19.3.0",
      typescript: "6.0.3",
    },
  }
  await write(join(directory, "package.json"), JSON.stringify(install))
  await write(
    join(directory, "pnpm-workspace.yaml"),
    "allowBuilds:\n  esbuild: true\n  sharp: false\n",
  )
  await Promise.all(
    animationDefinitions.map(async (effect) => {
      const output = join(directory, "copied", effect.id)
      await cp(join(generated, effect.id), output, { recursive: true })
      const config = { ...effect.defaults, duration: 900, loop: false, trigger: "manual" }
      await write(join(output, "Example.tsx"), generateReactExample(effect, message, config))
      await write(join(output, "index.html"), generateVanillaExample(effect, message, config))
    }),
  )
  pm(
    [
      "install",
      ...(store ? ["--store-dir", store] : []),
      ...(process.env.TEXTMOTION_OFFLINE ? ["--offline"] : []),
    ],
    directory,
  )
  const symlink = await readdir(join(directory, "node_modules", "@textmotion"))
  assert.deepEqual(symlink.sort(), ["core", "react"])
  pm(["exec", "tsc", "--noEmit"], directory)
  return directory
}

function checkCompletions(directory) {
  const configPath = join(directory, "tsconfig.json")
  const { config } = ts.readConfigFile(configPath, ts.sys.readFile)
  const parsed = ts.parseJsonConfigFileContent(config, ts.sys, directory)
  const file = join(directory, "types.tsx")
  const source = ts.sys.readFile(file)
  const service = ts.createLanguageService({
    ...ts.sys,
    getCompilationSettings: () => parsed.options,
    getScriptFileNames: () => [file],
    getScriptVersion: () => "0",
    getScriptSnapshot(path) {
      const content = ts.sys.readFile(path)
      return content === undefined ? undefined : ts.ScriptSnapshot.fromString(content)
    },
    getCurrentDirectory: () => directory,
    getDefaultLibFileName: ts.getDefaultLibFilePath,
  })
  try {
    for (const [marker, expected, unsupported] of [
      ["wave options", "stagger", "fromText"],
      ["morph options", "fromText", "stagger"],
    ]) {
      const comment = source.indexOf(`/* ${marker} */`)
      assert.ok(comment >= 0)
      const position = source.lastIndexOf("{", comment) + 1
      const entries = service.getCompletionsAtPosition(file, position, {})?.entries ?? []
      assert.ok(
        entries.some(({ name }) => name === expected),
        marker,
      )
      assert.ok(!entries.some(({ name }) => name === unsupported), marker)
    }
  } finally {
    service.dispose()
  }
}

async function checkPackageEntries(directory) {
  const ids = animationDefinitions.map(({ id }) => id)
  await write(
    join(directory, "imports.mjs"),
    `
    import assert from "node:assert/strict"
    import { createRequire } from "node:module"
    import { createElement } from "react"
    import { renderToString } from "react-dom/server"
    import { TextMotion } from "@textmotion/react"
    import { segmentText } from "@textmotion/core"
    const require = createRequire(import.meta.url)
    assert.deepEqual(require("@textmotion/core").segmentText("👩🏽‍💻", "character"), segmentText("👩🏽‍💻", "character"))
    assert.match(renderToString(createElement(TextMotion, { effect: "wave", text: "Root entry" })), /Root entry/)
    for (const id of ${JSON.stringify(ids)}) {
      const { TextMotion: Packaged } = await import("@textmotion/react/effects/" + id)
      const { TextMotion: Copied } = await import("./copied/" + id + "/" + id + ".mjs")
      const core = await import("@textmotion/core/effects/" + id)
      const vanilla = await import("./copied/" + id + "/" + id + ".vanilla.mjs")
      assert.deepEqual(vanilla.defaultConfig, core.defaultConfig, id)
      assert.equal(typeof vanilla.mountTextMotion, "function")
      const props = { text: "Unicode 👩🏽‍💻\\nSecond line" }
      const packaged = renderToString(createElement(Packaged, props))
      assert.equal(renderToString(createElement(Copied, props)), packaged, id)
      assert.match(packaged, /aria-hidden="true"/)
    }
    await assert.rejects(import("@textmotion/core/dist/esm/index.js"), { code: "ERR_PACKAGE_PATH_NOT_EXPORTED" })
  `,
  )
  run(process.execPath, ["imports.mjs"], directory)

  const result = await build({
    absWorkingDir: directory,
    stdin: {
      resolveDir: directory,
      contents: 'export { TextMotion } from "@textmotion/react/effects/wave"',
    },
    format: "esm",
    bundle: true,
    external: ["react"],
    metafile: true,
    write: false,
  })
  assert.ok(
    !Object.keys(result.metafile.inputs).some((path) =>
      /@textmotion\/(core|react)\/dist\/esm\/index\.js$/.test(path),
    ),
  )
  assert.doesNotMatch(
    result.outputFiles[0].text,
    /A sampled spring|A starting phrase compresses|animationDefinitions/,
  )
}

const mediaTypes = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".txt": "text/plain",
}

async function withNextServer(directory, callback) {
  const server = spawn(
    process.execPath,
    [
      join(directory, "node_modules/next/dist/bin/next"),
      "start",
      "--hostname",
      "127.0.0.1",
      "--port",
      "0",
    ],
    {
      cwd: directory,
      stdio: ["ignore", "pipe", "inherit"],
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
    },
  )
  let output = ""
  server.stdout.on("data", (chunk) => {
    output += chunk
  })
  const completed = once(server, "exit")
  try {
    for (let attempt = 0; attempt < 120; attempt++) {
      const origin = output.match(/http:\/\/127\.0\.0\.1:[1-9]\d*/)?.[0]
      if (origin && /Ready in/.test(output)) {
        const response = await fetch(origin, { signal: AbortSignal.timeout(10000) })
        assert.equal(response.status, 200)
        return await callback(origin, await response.text())
      }
      if (server.exitCode !== null) break
      await setTimeout(100)
    }
    throw new Error(`Next.js failed to start. ${output}`)
  } finally {
    server.kill()
    await completed
  }
}

async function checkBrowser(apps) {
  const { chromium } = await import(process.env.TEXTMOTION_PLAYWRIGHT ?? "playwright")
  const browser = await chromium.launch({ executablePath: process.env.TEXTMOTION_CHROMIUM })
  try {
    for (const { name, directory, index, origin = "http://textmotion-consumer.test" } of apps) {
      const errors = []
      const context = await browser.newContext()
      try {
        if (directory)
          await context.route(`${origin}/**`, async (route) => {
            const url = new URL(route.request().url())
            const path = join(
              directory,
              url.pathname.endsWith("/") ? `${url.pathname}index.html` : url.pathname,
            )
            if (url.pathname === "/") await route.fulfill({ body: index, contentType: "text/html" })
            else await route.fulfill({ path, contentType: mediaTypes[extname(path)] })
          })
        const page = await context.newPage()
        page.on("pageerror", (error) => errors.push(error.message))
        page.on("console", (event) => {
          if (event.type() === "error")
            errors.push(`${event.text()} ${event.location().url}`.trim())
        })
        assert.match(index, /Café 👩🏽‍💻\nمرحبا 🇵🇭/)
        await page.goto(origin)
        assert.equal(await page.locator("#package .tm-source").textContent(), message)
        await page.getByRole("button", { name: "Play package" }).click()
        await page.locator('#package[data-status="playing"] .tm-overlay > *').first().waitFor()
        await page.getByRole("button", { name: "Pause package" }).click()
        await page.locator('#package[data-status="paused"]').waitFor()
        await page.getByRole("button", { name: "Resume package" }).click()
        await page.locator('#package[data-status="playing"]').waitFor()
        await page.getByRole("button", { name: "Reset package" }).click()
        await page.locator('#package[data-status="ready"]').waitFor()
        await page.locator("#copied").getByRole("button", { name: "Replay" }).click()
        await page.locator("#copied .tm-overlay > *").first().waitFor()
        if (name === "next") await page.getByText("Rendered from a Server Component").waitFor()
        await page.emulateMedia({ reducedMotion: "reduce" })
        await page.locator('#package[data-status="reduced"]').waitFor()
        assert.equal(await page.locator(".tm-overlay > *").count(), 0)
        assert.deepEqual(errors, [], name)
      } finally {
        await context.close()
      }
      console.log(`${name}: production SSR output and browser hydration passed.`)
    }

    const origin = "http://textmotion-vanilla.test"
    const page = await browser.newPage()
    const errors = []
    page.on("pageerror", (error) => errors.push(error.message))
    await page.route(`${origin}/**`, async (route) => {
      const { pathname } = new URL(route.request().url())
      const path = join(workspace, "vite/copied", pathname)
      await route.fulfill({ path, contentType: mediaTypes[extname(path)] })
    })
    for (const { id } of animationDefinitions) {
      await page.goto(`${origin}/${id}/index.html`)
      assert.equal(await page.locator(".tm-source").textContent(), message)
      await page.getByRole("button", { name: "Replay" }).click()
      await page.locator(".tm-overlay > *").first().waitFor()
    }
    assert.deepEqual(errors, [])
    console.log("Plain JavaScript: all 40 standalone effects played with their copied CSS.")
  } finally {
    await browser.close()
  }
}

try {
  assert.equal(pm(["--version"], root, true).trim(), "12.29.0")
  run(process.execPath, ["scripts/build-distribution.mjs", "packages"])
  run(process.execPath, ["scripts/build-distribution.mjs", "standalone"])
  const core = await pack("core")
  const react = await pack("react")
  const vite = await consumer("vite", core, react)
  checkCompletions(vite)
  await checkPackageEntries(vite)
  pm(["exec", "vite", "build"], vite)
  pm(["exec", "vite", "build", "--ssr", "entry-server.tsx", "--outDir", "server-dist"], vite)
  const { render } = await import(pathToFileURL(join(vite, "server-dist/entry-server.js")))
  const html = (await readFile(join(vite, "dist/index.html"), "utf8")).replace(
    "<!--ssr-outlet-->",
    render,
  )
  const next = await consumer("next", core, react)
  pm(["exec", "next", "build", "--webpack"], next)
  await withNextServer(next, (origin, index) =>
    checkBrowser([
      { name: "vite", directory: join(vite, "dist"), index: html },
      { name: "next", origin, index },
    ]),
  )
} finally {
  if (process.env.TEXTMOTION_KEEP_CONSUMERS) console.log(workspace)
  else await rm(workspace, { recursive: true, force: true })
}
