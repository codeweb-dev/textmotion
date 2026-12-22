import { defaults } from "../config"
import { animateSequence } from "../native"
import type { AnimationEffect } from "../types"

export const typewriter = {
  id: "typewriter",
  name: "Typewriter",
  description: "Graphemes appear one at a time, with the full line width reserved.",
  category: "Typing",
  unit: "character",
  kinds: ["entrance"],
  defaults: { ...defaults, duration: 100, stagger: 62, easing: "linear" },
  properties: ["duration", "delay", "stagger", "speed", "direction", "repeat", "loop", "trigger"],
  previewText: "A note to the future. ✍🏽\nCafe\u0301 · नमस्ते",
  source: { entry: "src/lib/animation/effects/typewriter.ts", dependencies: [] },
  animate(groups, config) {
    return animateSequence(groups, config, () => [
      { opacity: 0, easing: "steps(1, jump-end)" },
      { opacity: 1 },
    ])
  },
} satisfies AnimationEffect
