import { defaults, type AnimationConfig } from "../config"
import { animateSequence } from "../native"
import type { AnimationEffect, TextLayer } from "../types"
import { cursorLayers } from "./sequence"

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
  description: "Graphemes step into place with punctuation pauses and a traveling caret.",
  category: "Typing",
  unit: "character",
  kinds: ["entrance"],
  defaults: { ...defaults, duration: 100, stagger: 48, easing: "linear" },
  properties: ["duration", "delay", "stagger", "speed", "direction", "repeat", "loop", "trigger"],
  previewText: "A note to the future. ✍🏽\nCafe\u0301 · नमस्ते",
  source: { entry: "src/lib/animation/effects/typewriter.ts", dependencies: [] },
  animate(groups, config) {
    const starts = typewriterStartOffsets(groups, config)
    const cursors = cursorLayers(groups)
    return [
      ...animateSequence(
        groups,
        config,
        () => [
          { opacity: 0, transform: "translateY(0.055em)", easing: "steps(1, jump-end)" },
          { opacity: 1, transform: "translateY(0)", offset: 0.5 },
          { opacity: 1, transform: "translateY(0)" },
        ],
        starts,
      ),
      ...animateSequence(
        cursors,
        config,
        (_, index) => {
          const next = starts[index + (config.direction === "reverse" ? -1 : 1)]
          const hideAt =
            next === undefined
              ? 1
              : Math.min(1, 0.42 + Math.abs(next - starts[index]!) / config.duration)
          return next === undefined
            ? [
                { opacity: 0, offset: 0 },
                { opacity: 1, offset: 0.42 },
                { opacity: 0, offset: 0.58 },
                { opacity: 1, offset: 0.74 },
                { opacity: 0, offset: 0.9 },
                { opacity: 1, offset: 1 },
              ]
            : [
                { opacity: 0, offset: 0 },
                { opacity: 1, offset: 0.42 },
                { opacity: 1, offset: Math.max(0.42, hideAt - 0.03) },
                { opacity: 0, offset: hideAt },
              ]
        },
        starts,
      ),
    ]
  },
} satisfies AnimationEffect
