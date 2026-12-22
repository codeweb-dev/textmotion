import { animateSequence } from "../native"
import type { AnimationEffect } from "../types"
import { originalLayers, sequence } from "./sequence"

const effect = sequence({
  id: "line-reveal",
  name: "Line Reveal",
  category: "Reveal",
  description: "A rule draws under each line, then gives way to the text.",
  previewText: "Read between the lines.\nLeave room for more.",
  unit: "line",
  timing: { duration: 750, stagger: 140 },
  frames: ({ direction, intensity }, _, __, { element }) => {
    element.style.background = `linear-gradient(currentColor, currentColor) ${direction === "forward" ? "left" : "right"} bottom / 0% ${1 + intensity}px no-repeat`
    return [
      { backgroundSize: `0% ${1 + intensity}px`, opacity: 0.75 },
      { backgroundSize: `100% ${1 + intensity}px`, opacity: 1, offset: 0.42 },
      { backgroundSize: `100% ${1 + intensity}px`, opacity: 1, offset: 0.65 },
      { backgroundSize: `0% ${1 + intensity}px`, opacity: 1 },
    ]
  },
})

export const lineReveal: AnimationEffect = {
  ...effect,
  animate(groups, config) {
    return [
      ...effect.animate(groups, config),
      ...animateSequence(originalLayers(groups), config, () => [
        { opacity: 0 },
        { opacity: 0, offset: 0.28 },
        { opacity: 1, offset: 0.65 },
        { opacity: 1 },
      ]),
    ]
  },
}
