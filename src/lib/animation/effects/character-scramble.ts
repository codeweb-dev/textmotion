import { defaults } from "../config"
import { animateSequence } from "../native"
import type { AnimationEffect } from "../types"

const symbols = "×+=:◊·"

export const characterScramble = {
  id: "character-scramble",
  name: "Character Scramble",
  description: "Transient symbols resolve into the original letters and numbers.",
  category: "Typing",
  unit: "character",
  kinds: ["interactive", "entrance"],
  defaults: { ...defaults, duration: 500, stagger: 31, trigger: "interaction", easing: "linear" },
  properties: [
    "duration",
    "delay",
    "stagger",
    "speed",
    "direction",
    "repeat",
    "loop",
    "trigger",
    "intensity",
  ],
  previewText: "Signal found / 2084",
  source: { entry: "src/lib/animation/effects/character-scramble.ts", dependencies: [] },
  animate(groups, config) {
    const steps = Math.ceil(config.intensity * 2)
    if (!steps) return []
    const originals = groups.map((layers) =>
      layers.filter(({ text }) => /^[\p{L}\p{N}]/u.test(text)),
    )
    const decoys = Array.from({ length: steps }, (_, step) =>
      originals.map((layers, index) =>
        layers.map((layer) => {
          const element = document.createElement("span")
          element.className = "tm-decoy"
          element.textContent = symbols[(index * 3 + step) % symbols.length]!
          layer.element.append(element)
          return { ...layer, element }
        }),
      ),
    )
    const mirrors = originals.map((layers) =>
      layers.map((layer) => ({
        ...layer,
        element: layer.element.firstElementChild as HTMLElement,
      })),
    )
    const resolve = 0.8
    const stepEasing = "steps(1, jump-end)"
    const animations = animateSequence(mirrors, config, () => [
      { opacity: 0, transform: "translateY(0.04em) scale(0.97)", easing: stepEasing },
      { opacity: 0.78, transform: "translateY(-0.01em) scale(1.01)", offset: resolve },
      { opacity: 1, transform: "translateY(0) scale(1)" },
    ])
    for (const [step, layers] of decoys.entries()) {
      const start = (resolve * step) / steps
      const end = (resolve * (step + 1)) / steps
      animations.push(
        ...animateSequence(layers, config, () => [
          ...(step ? [{ opacity: 0, offset: 0, easing: stepEasing }] : []),
          { opacity: 1, offset: start, easing: stepEasing },
          { opacity: 0, offset: end },
          { opacity: 0, offset: 1 },
        ]),
      )
    }
    return animations
  },
} satisfies AnimationEffect
