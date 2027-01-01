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
  timing: { duration: 880, stagger: 138, easing: "smooth" },
  frames: ({ direction, intensity }, _, __, { element }) => {
    const forward = direction === "forward"
    const closed = forward ? "inset(-30% 100% -30% 0)" : "inset(-30% 0 -30% 100%)"
    element.style.background = `linear-gradient(currentColor, currentColor) ${forward ? "left" : "right"} bottom / 0% ${1 + intensity}px no-repeat`
    return [
      { clipPath: closed, backgroundSize: `0% ${1 + intensity}px`, opacity: 0.75 },
      {
        clipPath: "inset(-30% -5% -30% -5%)",
        backgroundSize: `100% ${1 + intensity}px`,
        opacity: 1,
        offset: 0.42,
      },
      {
        clipPath: "inset(-30% -5% -30% -5%)",
        backgroundSize: `100% ${1 + intensity}px`,
        opacity: 1,
        offset: 0.65,
      },
      {
        clipPath: "inset(-30% -5% -30% -5%)",
        backgroundSize: `0% ${1 + intensity}px`,
        opacity: 1,
      },
    ]
  },
})

export const lineReveal: AnimationEffect = {
  ...effect,
  animate(groups, config) {
    return [
      ...effect.animate(groups, config),
      ...animateSequence(originalLayers(groups), config, () => [
        { opacity: 0, filter: "blur(2px)", transform: "translateY(0.12em)" },
        { opacity: 0, filter: "blur(2px)", transform: "translateY(0.12em)", offset: 0.34 },
        { opacity: 0.88, filter: "blur(0.4px)", transform: "translateY(-0.012em)", offset: 0.76 },
        { opacity: 1, filter: "blur(0px)", transform: "translateY(0)" },
      ]),
    ]
  },
}
