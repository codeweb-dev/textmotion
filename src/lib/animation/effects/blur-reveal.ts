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
  defaults: { ...defaults, duration: 680, stagger: 118, easing: "smooth" },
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
      {
        opacity: 0,
        filter: `blur(${6 * config.intensity}px)`,
        transform: "translateY(0.14em) scale(0.985)",
      },
      {
        opacity: 0.82,
        filter: `blur(${1.4 * config.intensity}px)`,
        transform: "translateY(-0.015em) scale(1.002)",
        offset: 0.72,
      },
      { opacity: 1, filter: "blur(0px)", transform: "translateY(0) scale(1)" },
    ])
  },
} satisfies AnimationEffect
