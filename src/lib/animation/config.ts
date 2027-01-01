import type { AnimationConfig, CubicBezier, EasingPreset } from "./public-types"

export type { AnimationConfig, CubicBezier, EasingPreset } from "./public-types"

export const defaultCustomBezier: CubicBezier = [0.22, 1, 0.36, 1]

export const easings = {
  linear: "linear",
  "ease-in": "cubic-bezier(0.42, 0, 1, 1)",
  "ease-out": "cubic-bezier(0.23, 1, 0.32, 1)",
  "ease-in-out": "cubic-bezier(0.77, 0, 0.175, 1)",
  smooth: "cubic-bezier(0.22, 1, 0.36, 1)",
  spring:
    "linear(0, 0.08 2%, 0.3 5%, 0.62 9%, 0.91 13%, 1.1 18%, 1.15 22%, 1.11 27%, 1.04 33%, 0.99 41%, 0.98 50%, 1 65%, 1)",
  elastic:
    "linear(0, 0.02 1%, 0.11 3%, 0.43 6%, 0.85 10%, 1.18 14%, 1.29 18%, 1.18 22%, 0.99 26%, 0.87 30%, 0.88 35%, 0.98 41%, 1.06 47%, 1.04 54%, 0.99 62%, 0.98 72%, 1 85%, 1)",
  custom: "cubic-bezier(0.22, 1, 0.36, 1)",
} satisfies Record<EasingPreset, string>

export const easingLabels: Record<EasingPreset, string> = {
  linear: "Linear",
  "ease-in": "Ease in",
  "ease-out": "Ease out",
  "ease-in-out": "Ease in out",
  smooth: "Smooth",
  spring: "Spring",
  elastic: "Elastic",
  custom: "Custom cubic Bézier",
}

const linearFallbacks: Partial<Record<EasingPreset, string>> = {
  spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
  elastic: "cubic-bezier(0.175, 1.4, 0.32, 1)",
}

export const bezierLimits = {
  x: { min: 0, max: 1, step: 0.01 },
  y: { min: -2, max: 3, step: 0.01 },
}

function roundBezier(value: number) {
  return Math.round(value * 100) / 100
}

export function normalizeBezier(value: unknown): CubicBezier {
  if (!Array.isArray(value) || value.length !== 4) return [...defaultCustomBezier]
  const [x1, y1, x2, y2] = value
  const clamp = (entry: unknown, fallback: number, min: number, max: number) =>
    typeof entry === "number" && Number.isFinite(entry)
      ? roundBezier(Math.min(max, Math.max(min, entry)))
      : fallback
  return [
    clamp(x1, defaultCustomBezier[0], bezierLimits.x.min, bezierLimits.x.max),
    clamp(y1, defaultCustomBezier[1], bezierLimits.y.min, bezierLimits.y.max),
    clamp(x2, defaultCustomBezier[2], bezierLimits.x.min, bezierLimits.x.max),
    clamp(y2, defaultCustomBezier[3], bezierLimits.y.min, bezierLimits.y.max),
  ]
}

export function formatCubicBezier(bezier: CubicBezier) {
  const [x1, y1, x2, y2] = normalizeBezier(bezier)
  return `cubic-bezier(${x1}, ${y1}, ${x2}, ${y2})`
}

export function resolveEasing(
  config: Pick<AnimationConfig, "easing"> & { customBezier?: CubicBezier },
): string {
  if (config.easing === "custom")
    return formatCubicBezier(config.customBezier ?? defaultCustomBezier)
  const fallback = linearFallbacks[config.easing]
  if (
    fallback &&
    !(
      typeof CSS !== "undefined" &&
      typeof CSS.supports === "function" &&
      CSS.supports("animation-timing-function", "linear(0, 1)")
    )
  ) {
    return fallback
  }
  return easings[config.easing]
}

export const defaults = {
  duration: 600,
  delay: 0,
  stagger: 45,
  easing: "ease-out" as EasingPreset,
  speed: 1,
  direction: "forward" as "forward" | "reverse",
  repeat: 0,
  loop: false,
  trigger: "manual" as "manual" | "visible" | "interaction",
  intensity: 1,
  fromText: "",
  phase: "entrance" as "entrance" | "exit",
}

export type AnimationProperty = keyof typeof defaults | "customBezier" | "unit"

export const numberLimits = {
  duration: { min: 100, max: 3000, step: 10 },
  delay: { min: 0, max: 2000, step: 10 },
  stagger: { min: 0, max: 200, step: 1 },
  speed: { min: 0.25, max: 3, step: 0.05 },
  repeat: { min: 0, max: 8, step: 1 },
  intensity: { min: 0, max: 2, step: 0.05 },
}

export function normalizeConfig(base: AnimationConfig, values: Partial<AnimationConfig>) {
  const config: AnimationConfig = { ...base, ...values }
  for (const key of Object.keys(numberLimits) as (keyof typeof numberLimits)[]) {
    const { min, max } = numberLimits[key]
    const value = Number.isFinite(config[key]) ? config[key] : base[key]
    config[key] = Math.min(max, Math.max(min, key === "repeat" ? Math.round(value) : value))
  }
  if (!Object.hasOwn(easings, config.easing)) config.easing = base.easing
  if (config.customBezier !== undefined) config.customBezier = normalizeBezier(config.customBezier)
  else delete config.customBezier
  if (config.unit === undefined) delete config.unit
  return config
}
