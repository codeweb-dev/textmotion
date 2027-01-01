import { spring } from "motion"
import { defaults } from "../config"
import { animateSequence } from "../native"
import type { AnimationEffect } from "../types"

export const elasticReveal = {
  id: "elastic-reveal",
  name: "Elastic Reveal",
  description: "The phrase lands with a small spring and comes to rest.",
  category: "Motion",
  unit: "text",
  kinds: ["entrance"],
  defaults: { ...defaults, duration: 720 },
  properties: ["duration", "delay", "speed", "direction", "repeat", "loop", "trigger", "intensity"],
  previewText: "Good things bounce back.",
  source: { entry: "src/lib/animation/effects/elastic-reveal.ts", dependencies: ["motion"] },
  animate(groups, config) {
    const bounce = spring({ keyframes: [0, 1], duration: config.duration, bounce: 0.16 })
    const shift = 14 * config.intensity * (config.direction === "reverse" ? -1 : 1)
    const frames = Array.from({ length: 31 }, (_, index) => {
      const offset = index / 30
      const progress = index === 30 ? 1 : bounce.next(offset * config.duration).value
      return {
        offset,
        opacity: 1 - Math.pow(1 - offset, 3),
        transform: `translateY(${(1 - progress) * shift}px) translateX(${(1 - progress) * shift * 0.08}px) scale(${1 - (1 - progress) * 0.035 * config.intensity})`,
        easing: "linear",
      }
    })
    return animateSequence(groups, config, () => frames)
  },
} satisfies AnimationEffect
