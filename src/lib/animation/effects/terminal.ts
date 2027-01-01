import { animateSequence, staggerOffset } from "../native"
import type { AnimationEffect } from "../types"
import { cursorLayers, originalLayers, sequence } from "./sequence"

const effect = sequence({
  id: "terminal",
  name: "Terminal",
  category: "Typing",
  description: "A block cursor advances through each character with a measured terminal cadence.",
  previewText: "> sync all systems\n> access granted",
  unit: "character",
  timing: { duration: 180, stagger: 34, easing: "linear" },
  controls: [],
  frames: () => [
    { opacity: 0, transform: "translateY(0.035em)", easing: "steps(1, jump-end)" },
    { opacity: 1, transform: "translateY(0)", offset: 0.22 },
    { opacity: 1 },
  ],
})

export const terminal: AnimationEffect = {
  ...effect,
  animate(groups, config) {
    const cursors = cursorLayers(groups, true)
    const starts = groups.map((_, index) => staggerOffset(index, groups.length, config))
    return [
      ...effect.animate(originalLayers(groups), config),
      ...animateSequence(
        cursors,
        config,
        (_, index) => {
          const next = starts[index + (config.direction === "reverse" ? -1 : 1)]
          const stop = Math.min(
            1,
            0.18 + Math.abs((next ?? starts[index]!) - starts[index]!) / config.duration,
          )
          return [
            { opacity: 0, transform: "scaleY(0.72)", offset: 0, easing: "steps(1, jump-end)" },
            { opacity: 0.86, transform: "scaleY(1)", offset: 0.18 },
            ...(next === undefined
              ? [
                  { opacity: 0, offset: 0.42, easing: "steps(1, jump-end)" },
                  { opacity: 0.86, offset: 0.58 },
                  { opacity: 0, offset: 0.76 },
                  { opacity: 0.86, offset: 1 },
                ]
              : [
                  { opacity: 0.86, offset: Math.max(0.18, stop - 0.025) },
                  { opacity: 0, offset: stop },
                ]),
          ]
        },
        starts,
      ),
    ]
  },
}
