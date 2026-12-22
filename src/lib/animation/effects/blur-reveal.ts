import { defaults } from "../config"
import { animateSequence } from "../native"
import type { AnimationEffect } from "../types"

export const blurReveal = {
  id: "blur-reveal",
  name: "Blur Reveal",
  description: "Each visible line resolves from a soft blur.",
  category: "Reveal",
  unit: "line",
  kinds: ["entrance"],
  defaults: { ...defaults, duration: 560, stagger: 120 },
  properties: [
    "duration",
    "delay",
    "stagger",
    "easing",
    "speed",
    "direction",
    "repeat",
    "loop",
    "trigger",
    "intensity",
  ],
  previewText: "Look a little closer.\n見えてくる。",
  source: { entry: "src/lib/animation/effects/blur-reveal.ts", dependencies: [] },
  animate(groups, config) {
    return animateSequence(groups, config, () => [
      { opacity: 0, filter: `blur(${4 * config.intensity}px)`, transform: "translateY(4px)" },
      { opacity: 1, filter: "blur(0px)", transform: "translateY(0)" },
    ])
  },
} satisfies AnimationEffect
