import { defaults, resolveEasing } from "../config"
import { staggerOffset } from "../native"
import type { AnimationEffect } from "../types"
import "./wave.css"

export const wave = {
  id: "wave",
  name: "Wave",
  description: "A ripple travels through the words and loops back.",
  category: "Motion",
  unit: "word",
  kinds: ["continuous"],
  defaults: { ...defaults, duration: 1320, stagger: 92, easing: "ease-in-out", loop: true },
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
  previewText: "Rise and fall like water.",
  source: {
    entry: "src/lib/animation/effects/wave.ts",
    styles: "src/lib/animation/effects/wave.css",
    dependencies: [],
  },
  animate(groups, config) {
    for (const [index, layers] of groups.entries()) {
      for (const { element } of layers) {
        const offset = staggerOffset(index, groups.length, config)
        element.classList.add("tm-wave")
        element.style.setProperty("--tm-wave-offset", `${-7 * config.intensity}px`)
        element.style.setProperty("--tm-wave-scale", String(1 + 0.035 * config.intensity))
        element.style.setProperty("--tm-wave-duration", `${config.duration}ms`)
        element.style.setProperty("--tm-wave-delay", `${config.delay + offset}ms`)
        element.style.setProperty("--tm-wave-easing", resolveEasing(config))
        element.style.setProperty(
          "--tm-wave-iterations",
          config.loop ? "infinite" : String(config.repeat + 1),
        )
      }
    }
    return groups.flatMap((layers) =>
      layers.flatMap(({ element }) =>
        element.getAnimations().map((animation) => {
          animation.playbackRate = config.speed
          return animation
        }),
      ),
    )
  },
} satisfies AnimationEffect
