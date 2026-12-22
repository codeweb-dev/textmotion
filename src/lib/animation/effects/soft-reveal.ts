import { defaults } from "../config"
import { animateSequence } from "../native"
import type { AnimationEffect } from "../types"

export const softReveal = {
  id: "soft-reveal",
  name: "Soft Reveal",
  description: "The whole phrase drifts into view, or recedes on exit.",
  category: "Reveal",
  unit: "text",
  kinds: ["entrance", "exit"],
  defaults: { ...defaults, duration: 540 },
  properties: [
    "duration",
    "delay",
    "easing",
    "speed",
    "direction",
    "repeat",
    "loop",
    "trigger",
    "intensity",
    "phase",
  ],
  previewText: "Make room for stillness.",
  source: { entry: "src/lib/animation/effects/soft-reveal.ts", dependencies: [] },
  animate(groups, config) {
    const offset = 10 * config.intensity * (config.direction === "reverse" ? -1 : 1)
    const quiet = { opacity: 0, transform: `translateY(${offset}px)` }
    const clear = { opacity: 1, transform: "translateY(0)" }
    return animateSequence(groups, config, () =>
      config.phase === "exit" ? [clear, quiet] : [quiet, clear],
    )
  },
} satisfies AnimationEffect
