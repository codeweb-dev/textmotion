export const easings = {
  "ease-out": "cubic-bezier(0.23, 1, 0.32, 1)",
  "ease-in-out": "cubic-bezier(0.77, 0, 0.175, 1)",
  linear: "linear",
} as const

export const defaults = {
  duration: 600,
  delay: 0,
  stagger: 45,
  easing: "ease-out" as keyof typeof easings,
  speed: 1,
  direction: "forward" as "forward" | "reverse",
  repeat: 0,
  loop: false,
  trigger: "manual" as "manual" | "visible" | "interaction",
  intensity: 1,
  fromText: "",
  phase: "entrance" as "entrance" | "exit",
}

export type AnimationConfig = typeof defaults
export type AnimationProperty = keyof AnimationConfig

export const numberLimits = {
  duration: { min: 100, max: 3000, step: 10 },
  delay: { min: 0, max: 2000, step: 10 },
  stagger: { min: 0, max: 200, step: 1 },
  speed: { min: 0.25, max: 3, step: 0.05 },
  repeat: { min: 0, max: 8, step: 1 },
  intensity: { min: 0, max: 2, step: 0.05 },
}

export function normalizeConfig(base: AnimationConfig, values: Partial<AnimationConfig>) {
  const config = { ...base, ...values }
  for (const key of Object.keys(numberLimits) as (keyof typeof numberLimits)[]) {
    const { min, max } = numberLimits[key]
    const value = Number.isFinite(config[key]) ? config[key] : base[key]
    config[key] = Math.min(max, Math.max(min, key === "repeat" ? Math.round(value) : value))
  }
  return config
}
