import {
  defaultCustomBezier,
  normalizeBezier,
  resolveEasing,
  type AnimationConfig,
} from "./animation/config"
import { getActiveUnit, getEffectiveProperties, normalizeEffectConfig } from "./animation/options"
import type { AnimationEffect } from "./animation/types"
import { getSupportedUnits } from "./animation/units"
import { getChangedEffectConfig, normalizeCanvas, type CanvasConfig } from "./playground"

export type StandaloneSource = { component: string; css: string; types: string; license: string }

export const localInstallCommands = ["pnpm add", "npm install", "yarn add", "bun add"].map(
  (command) => `${command} ./textmotion-core-0.1.0.tgz ./textmotion-react-0.1.0.tgz`,
)

function usageConfig(effect: AnimationEffect, config: AnimationConfig) {
  const changed = getChangedEffectConfig(effect, config)
  return Object.entries(changed)
    .map(([key, value]) => `${key}: ${JSON.stringify(value)}`)
    .join(", ")
}

export function generateReactExample(
  effect: AnimationEffect,
  text: string,
  config: AnimationConfig,
  canvas?: CanvasConfig,
  installed = false,
) {
  const normalized = normalizeEffectConfig(effect, config)
  const needsControls = normalized.trigger !== "visible"
  const suspend =
    normalized.loop || normalized.trigger === "visible" || effect.kinds.includes("continuous")
  const componentPath = installed ? `@textmotion/react/effects/${effect.id}` : `./${effect.id}.mjs`
  const styles = installed ? "@textmotion/react/styles.css" : `./${effect.id}.css`
  const changed = usageConfig(effect, normalized)
  const imports = [
    '"use client"',
    "",
    `import { TextMotion${needsControls ? ", useTextMotion" : ""} } from "${componentPath}"`,
    `import "${styles}"`,
  ]
  const stage = [
    "<TextMotion",
    ...(needsControls ? ["  ref={player}"] : []),
    `  text={${JSON.stringify(text)}}`,
    ...(changed ? [`  config={{ ${changed} }}`] : []),
    ...(suspend ? ["  suspendWhenHidden"] : []),
    "/>",
  ]
  const lines = []
  if (needsControls) {
    const interaction = normalized.trigger === "interaction"
    lines.push(
      ...stage,
      `<button type="button" onClick={() => player.current?.${interaction ? "activate" : "replay"}()}>`,
      `  ${interaction ? "Activate" : "Replay"}`,
      "</button>",
    )
  } else {
    lines.push(...stage)
  }
  const style =
    canvas &&
    JSON.stringify({
      fontSize: canvas.fontSize,
      fontWeight: canvas.fontWeight,
      textAlign: canvas.align,
      color: canvas.color,
      backgroundColor: canvas.background,
      minHeight: canvas.height,
      ...(canvas.width ? { maxWidth: canvas.width } : {}),
    })

  return [
    ...imports,
    "",
    "export default function Example() {",
    ...(needsControls ? ["  const player = useTextMotion()", ""] : []),
    "  return (",
    `    <div${style ? ` style={${style}}` : ""}>`,
    ...lines.map((line) => `      ${line}`),
    "    </div>",
    "  )",
    "}",
  ].join("\n")
}

export function generateConfigJson(
  effect: AnimationEffect,
  text: string,
  config: AnimationConfig,
  canvas?: CanvasConfig,
) {
  const normalized = normalizeEffectConfig(effect, config)
  const unit = getActiveUnit(effect, normalized)
  const properties = getEffectiveProperties(effect, unit)
  const supported = Object.fromEntries(properties.map((key) => [key, normalized[key]]))

  if (getSupportedUnits(effect.id, effect.unit).length > 1) supported.unit = unit
  if (normalized.easing === "custom") {
    supported.customBezier = normalizeBezier(normalized.customBezier ?? defaultCustomBezier)
  }

  return JSON.stringify(
    {
      animation: effect.id,
      text,
      unit,
      config: supported,
      ...(properties.includes("easing") ? { resolvedEasing: resolveEasing(normalized) } : {}),
      ...(canvas ? { canvas: normalizeCanvas(canvas) } : {}),
      dependencies: ["react@^19"],
    },
    null,
    2,
  )
}

export function generateVanillaExample(
  effect: AnimationEffect,
  text: string,
  config: AnimationConfig,
) {
  const id = effect.id
  const safeText = text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
  const current = normalizeEffectConfig(effect, config)
  const changed = usageConfig(effect, current).replaceAll("<", "\\u003c")
  const activation = current.trigger === "interaction" ? "activate" : "replay"
  const button = `<button type="button" id="${id}-play">${activation === "activate" ? "Activate" : "Replay"}</button>`
  const body = [
    `<link rel="stylesheet" href="./${id}.css">`,
    `<div id="${id}" class="tm-text" dir="auto">`,
    `  <div class="tm-source">${safeText}</div>`,
    '  <div class="tm-overlay" aria-hidden="true"></div>',
    "</div>",
    ...(current.trigger === "visible" ? [] : [button]),
    '<script type="module">',
    `  import { mountTextMotion } from "./${id}.vanilla.mjs"`,
    `  const player = mountTextMotion(document.getElementById("${id}"), { config: { ${changed} } })`,
    ...(current.trigger === "visible"
      ? []
      : [
          `  document.getElementById("${id}-play").addEventListener("click", player.controls.${activation})`,
        ]),
    "</script>",
  ].join("\n")
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${effect.name} · Text Motion</title>
</head>
<body>
${body}
</body>
</html>`
}

export function generateAgentPrompt(
  effect: AnimationEffect,
  text: string,
  config: AnimationConfig,
  source: StandaloneSource,
  canvas?: CanvasConfig,
) {
  const { id, name, unit } = effect
  const units = getSupportedUnits(id, unit)
  const properties = new Set(units.flatMap((item) => getEffectiveProperties(effect, item)))
  if (properties.has("easing")) properties.add("customBezier")
  if (units.length > 1) properties.add("unit")
  const file = (name: string, language: string, body: string) =>
    [`## ${name}`, "", `\`\`\`${language}`, body.trimEnd(), "```", ""].join("\n")

  return [
    `# Text Motion integration: ${name} (${id})`,
    "",
    effect.description,
    "",
    "- Use a React 19 project with its normal renderer (React DOM 19 for web). The component imports React and its JSX runtime. TypeScript consumers use the React 19 type declarations.",
    "- Place the component, CSS, declaration, and example in the same directory. Keep the client directive for Next.js and load the CSS once. For strict TypeScript setups without bundled CSS types, include the CSS declaration and enable allowArbitraryExtensions.",
    "- Keep the readable source and decorative aria-hidden overlay intact. The component respects system reduced motion. Set `forceReducedMotion` to disable motion in the application.",
    "- Use `useTextMotion()` and pass its ref to the component for play, pause, resume, replay, reset, or interaction activation.",
    "- Use `locale` for segmentation, `suspendWhenHidden` for off-screen pausing, and `onStatus` to observe playback. `text` takes a string, including Unicode and line breaks.",
    `- Supported config properties: ${[...properties].map((key) => `\`${key}\``).join(", ")}.`,
    `- Segmentation: ${units.join(", ")}. Duration, delay, and stagger use milliseconds. Stagger applies to split text, and custom Bézier coordinates apply when easing is \`custom\`.`,
    "",
    file("Example.tsx", "tsx", generateReactExample(effect, text, config, canvas)),
    file("Configuration", "json", generateConfigJson(effect, text, config, canvas)),
    file(`${id}.mjs`, "js", source.component),
    file(`${id}.d.mts`, "ts", source.types),
    file(`${id}.css`, "css", source.css),
    file(`${id}.d.css.ts`, "ts", "export {}"),
    file("LICENSE.txt", "text", source.license),
  ].join("\n")
}
