import { defaults, type AnimationConfig } from "../config"
import { animateSequence } from "../native"
import type { AnimationEffect, TextLayer } from "../types"

export function typewriterStartOffsets(groups: TextLayer[][], config: AnimationConfig) {
  const offsets = Array<number>(groups.length).fill(0)
  const order = Array.from({ length: groups.length }, (_, index) => index)
  if (config.direction === "reverse") order.reverse()

  let elapsed = 0
  for (const index of order) {
    const text = groups[index]!.map(({ text }) => text).join("")
    offsets[index] = elapsed
    elapsed +=
      config.stagger *
      (/\s/u.test(text) ? 0.55 : /[.!?…]$/u.test(text) ? 2.8 : /[,;:—–]$/u.test(text) ? 1.8 : 1)
  }
  return offsets
}

export const typewriter = {
  id: "typewriter",
  name: "Typewriter",
  description: "Graphemes appear one at a time, with the full line width reserved.",
  category: "Typing",
  unit: "character",
  kinds: ["entrance"],
  defaults: { ...defaults, duration: 100, stagger: 48, easing: "linear" },
  properties: ["duration", "delay", "stagger", "speed", "direction", "repeat", "loop", "trigger"],
  previewText: "A note to the future. ✍🏽\nCafe\u0301 · नमस्ते",
  source: { entry: "src/lib/animation/effects/typewriter.ts", dependencies: [] },
  animate(groups, config) {
    return animateSequence(
      groups,
      config,
      () => [
        { opacity: 0, transform: "translateY(0.055em)", easing: "steps(1, jump-end)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      typewriterStartOffsets(groups, config),
    )
  },
} satisfies AnimationEffect
