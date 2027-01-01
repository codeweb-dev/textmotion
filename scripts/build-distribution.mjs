import { Buffer } from "node:buffer"
import console from "node:console"
import { mkdir, readFile, rm, writeFile } from "node:fs/promises"
import { join, resolve } from "node:path"
import process from "node:process"
import { fileURLToPath, URL } from "node:url"
import { build } from "esbuild"

process.chdir(fileURLToPath(new URL("../", import.meta.url)))
const target = process.argv[2]
if (!["packages", "core", "react", "standalone"].includes(target)) {
  throw new Error("Choose packages, core, react, or standalone.")
}

const engine = resolve("src/lib/animation")
const compile = {
  bundle: true,
  format: "esm",
  target: "es2022",
  jsx: "automatic",
  loader: { ".css": "empty" },
}
const registry = await build({
  ...compile,
  stdin: {
    resolveDir: engine,
    contents: `
      export { animationDefinitions } from "./definitions"
      export { getSupportedUnits } from "./units"
      export { getEffectiveProperties } from "./options"
    `,
  },
  write: false,
})
const {
  animationDefinitions: effects,
  getSupportedUnits,
  getEffectiveProperties,
} = await import(
  `data:text/javascript;base64,${Buffer.from(registry.outputFiles[0].contents).toString("base64")}`
)
const baseStyles = await readFile(join(engine, "animation.css"), "utf8")
const publicTypes = await readFile(join(engine, "public-types.ts"), "utf8")
const license = await readFile("packages/core/LICENSE", "utf8")
const standaloneNotice =
  "/*! MIT License | Copyright (c) 2026 Text Motion contributors | See LICENSE.txt */"
const reactImport = 'import type { ReactElement, Ref, RefObject } from "react"'
const reactTypes = `
export type TextMotionProps<Config = Partial<AnimationConfig>> = PlaybackOptions<Config> & {
  text: string
  className?: string
  ref?: Ref<PlaybackControls>
}
export declare function useTextMotion(): RefObject<PlaybackControls | null>
`
const styles = new Map(
  await Promise.all(
    effects.map(async ({ id, source }) => [
      id,
      source.styles ? await readFile(source.styles, "utf8") : "",
    ]),
  ),
)
const coreSource = new Map()
const reactSource = new Map()
const configs = new Map()

for (const effect of effects) {
  const { id, source, defaults, unit } = effect
  const units = getSupportedUnits(id, unit)
  const properties = new Set(units.flatMap((option) => getEffectiveProperties(effect, option)))
  if (properties.has("easing")) properties.add("customBezier")
  const keys = [...properties].map((key) => JSON.stringify(key)).join(" | ")
  const unitType =
    units.length > 1 ? ` & { unit: ${units.map((u) => JSON.stringify(u)).join(" | ")} }` : ""
  const selectedDefaults = Object.fromEntries(
    getEffectiveProperties(effect, unit).map((key) => [key, defaults[key]]),
  )
  if (units.length > 1) selectedDefaults.unit = unit
  configs.set(id, `Partial<Pick<AnimationConfig, ${keys}>${unitType}>`)

  coreSource.set(
    `effects/${id}`,
    `
    import { bindAnimation } from "./mount"
    import { ${id.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase())} as effect } from ${JSON.stringify(resolve(source.entry))}
    export const mountTextMotion = /* @__PURE__ */ bindAnimation(effect)
    export const defaultConfig = ${JSON.stringify(selectedDefaults)}
  `,
  )
  reactSource.set(
    `effects/${id}`,
    `
    import { createTextAnimation } from "./react-api"
    import { mountTextMotion } from "@textmotion/core/effects/${id}"
    export const TextMotion = /* @__PURE__ */ createTextAnimation(mountTextMotion)
    export { useTextMotion } from "./react-api"
    export { defaultConfig } from "@textmotion/core/effects/${id}"
  `,
  )
}

function rootImports(exportName) {
  return effects
    .map(
      ({ id }, index) =>
        `import { ${exportName} as effect${index} } from "textmotion:effects/${id}"`,
    )
    .join("\n")
}

const effectMap = effects
  .map(({ id }, index) => `${JSON.stringify(id)}: effect${index}`)
  .join(",\n")
coreSource.set(
  "index",
  `
  ${rootImports("mountTextMotion")}
  export { normalizeBezier, resolveEasing } from "./config"
  export { segmentText } from "./segments"

  const effects = { ${effectMap} }
  export function mountTextMotion(root, { effect, ...options }) {
    if (!Object.hasOwn(effects, effect)) throw new RangeError("Unknown Text Motion effect: " + effect)
    return effects[effect](root, options)
  }
`,
)
reactSource.set(
  "index",
  `
  import { createElement } from "react"
  ${rootImports("TextMotion")}
  export { useTextMotion } from "./react-api"

  const effects = { ${effectMap} }
  export function TextMotion({ effect, ...props }) {
    if (!Object.hasOwn(effects, effect)) throw new RangeError("Unknown Text Motion effect: " + effect)
    return createElement(effects[effect], { ...props, key: effect })
  }
`,
)

function virtualEntries(entries, standalone = false) {
  return {
    name: "textmotion-entries",
    setup(plugin) {
      plugin.onResolve({ filter: /^textmotion:/ }, ({ path }) => ({
        path: path.slice("textmotion:".length),
        namespace: "textmotion",
      }))
      plugin.onResolve({ filter: /^@textmotion\/core\/effects\// }, ({ path }) => {
        if (!standalone) return { path, external: true }
        return { path: path.slice("@textmotion/core/".length), namespace: "textmotion-core" }
      })
      plugin.onLoad({ filter: /.*/, namespace: "textmotion" }, ({ path }) => ({
        contents: entries.get(path),
        resolveDir: engine,
      }))
      plugin.onLoad({ filter: /.*/, namespace: "textmotion-core" }, ({ path }) => ({
        contents: coreSource.get(path),
        resolveDir: engine,
      }))
    },
  }
}

async function write(path, value) {
  await mkdir(resolve(path, ".."), { recursive: true })
  await writeFile(path, value)
}

function declarations(kind, id) {
  const config = configs.get(id)
  if (kind === "core") {
    return `import type { AnimationConfig, MountedTextMotion, PlaybackOptions } from "../index.js"
export type Config = ${config}
export declare const defaultConfig: Readonly<Config>
export declare function mountTextMotion(root: HTMLElement, options?: PlaybackOptions<Config>): MountedTextMotion
`
  }
  return `${reactImport}
import type { AnimationConfig, PlaybackControls, PlaybackOptions } from "@textmotion/core"
import type { Config } from "@textmotion/core/effects/${id}"
export type { Config } from "@textmotion/core/effects/${id}"
export { defaultConfig } from "@textmotion/core/effects/${id}"
${reactTypes}
export declare function TextMotion(props: TextMotionProps<Config>): ReactElement
`
}

const mapType = `export type ConfigByEffect = {
${effects.map(({ id }) => `  "${id}": ${configs.get(id)}`).join("\n")}
}
export type AnimationId = keyof ConfigByEffect
`
const rootCoreTypes = `${publicTypes}
${mapType}
export declare function normalizeBezier(value: unknown): CubicBezier
export declare function resolveEasing(config: Pick<AnimationConfig, "easing" | "customBezier">): string
export declare function segmentText(text: string, unit: "character" | "word", locale?: string): { text: string; index: number }[]
export declare function mountTextMotion(root: HTMLElement, options: {
  [Id in AnimationId]: { effect: Id } & PlaybackOptions<ConfigByEffect[Id]>
}[AnimationId]): MountedTextMotion
`
const rootReactTypes = `${reactImport}
import type { AnimationConfig, AnimationId, ConfigByEffect, PlaybackControls, PlaybackOptions } from "@textmotion/core"
export type { AnimationId, AnimationConfig, ConfigByEffect, CubicBezier, EasingPreset, PlaybackControls, PlaybackStatus, TextUnit } from "@textmotion/core"
${reactTypes}
export type SelectedTextMotionProps = {
  [Id in AnimationId]: { effect: Id } & TextMotionProps<ConfigByEffect[Id]>
}[AnimationId]
export declare function TextMotion(props: SelectedTextMotionProps): ReactElement
`

async function buildPackage(kind, entries) {
  const dist = resolve("packages", kind, "dist")
  await rm(dist, { recursive: true, force: true })
  const isReact = kind === "react"
  await build({
    ...compile,
    entryPoints: [...entries.keys()].map((key) => ({ in: `textmotion:${key}`, out: key })),
    plugins: [virtualEntries(entries)],
    external: isReact ? ["react"] : [],
    banner: isReact ? { js: '"use client";' } : undefined,
    splitting: true,
    outdir: join(dist, "esm"),
  })
  if (!isReact) {
    await build({
      ...compile,
      format: "cjs",
      platform: "node",
      entryPoints: ["textmotion:index"],
      plugins: [virtualEntries(entries)],
      outfile: join(dist, "index.cjs"),
    })
    await write(join(dist, "index.d.cts"), rootCoreTypes)
  }

  await Promise.all([
    write(join(dist, "index.d.ts"), isReact ? rootReactTypes : rootCoreTypes),
    write(join(dist, "styles.css"), [baseStyles, ...new Set(styles.values())].join("\n")),
    write(join(dist, "styles.d.css.ts"), "export {}\n"),
    ...effects.map(({ id }) => write(join(dist, "effects", `${id}.d.ts`), declarations(kind, id))),
  ])
}

async function buildStandalone() {
  const output = resolve("public/integrations")
  await rm(output, { recursive: true, force: true })
  const entries = effects.map(({ id }) => ({ in: `textmotion:effects/${id}`, out: id }))
  async function bundle(sources, react) {
    const { outputFiles } = await build({
      ...compile,
      entryPoints: entries,
      plugins: [virtualEntries(sources, react)],
      external: react ? ["react"] : [],
      banner: { js: react ? '"use client";\n' + standaloneNotice : standaloneNotice },
      outdir: output,
      write: false,
    })
    return outputFiles
  }
  const [components, vanilla] = await Promise.all([
    bundle(reactSource, true),
    bundle(coreSource, false),
  ])
  await Promise.all(
    effects.map(async ({ id }) => {
      const find = (files) => files.find(({ path }) => path === join(output, `${id}.js`)).text
      const type = `export type Config = ${configs.get(id)}`
      const component = find(components)
      const css = [baseStyles, styles.get(id)].join("\n")
      const types = `${reactImport}
${publicTypes}
${reactTypes}
${type}
export declare const defaultConfig: Readonly<Config>
export declare function TextMotion(props: TextMotionProps<Config>): ReactElement
`
      await Promise.all([
        write(join(output, id, "react.json"), JSON.stringify({ component, css, types, license })),
        write(join(output, id, `${id}.mjs`), component),
        write(join(output, id, `${id}.d.mts`), types),
        write(join(output, id, `${id}.css`), css),
        write(join(output, id, `${id}.d.css.ts`), "export {}\n"),
        write(join(output, id, `${id}.vanilla.mjs`), find(vanilla)),
        write(join(output, id, "LICENSE.txt"), license),
      ])
    }),
  )
}

if (target === "standalone") await buildStandalone()
if (target === "packages" || target === "core") await buildPackage("core", coreSource)
if (target === "packages" || target === "react") await buildPackage("react", reactSource)
console.log(`Built ${target} for ${effects.length} effects.`)
