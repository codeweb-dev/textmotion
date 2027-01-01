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
  defaults: { ...defaults, duration: 660, easing: "smooth" },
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
    const offset = 8 * config.intensity * (config.direction === "reverse" ? -1 : 1)
    const quiet = {
      opacity: 0,
      filter: `blur(${3.5 * config.intensity}px)`,
      transform: `translateY(${offset}px) scale(0.985)`,
    }
    const clear = { opacity: 1, filter: "blur(0px)", transform: "translateY(0) scale(1)" }
    const settle = {
      opacity: 0.78,
      filter: "blur(0.7px)",
      transform: `translateY(${offset * 0.12}px) scale(0.998)`,
      offset: 0.76,
    }
    return animateSequence(groups, config, () =>
      config.phase === "exit" ? [clear, settle, quiet] : [quiet, settle, clear],
    )
  },
} satisfies AnimationEffect
