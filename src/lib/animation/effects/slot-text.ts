import { animateSequence } from "../native"
import type { AnimationEffect } from "../types"
import { originalLayers, sequence } from "./sequence"

const effect = sequence({
  id: "slot-text",
  name: "Slot Text",
  category: "Typing",
  description:
    "A vertical strip of numbers slips past each position before the original text locks in.",
  previewText: "Departure 08:42",
  unit: "character",
  timing: { duration: 680, stagger: 34, easing: "smooth" },
  frames: ({ intensity }) => [
    {
      opacity: 0,
      filter: `blur(${0.7 * intensity}px)`,
      transform: `translateY(${0.24 * intensity}em) scaleY(0.96)`,
    },
    { opacity: 0, filter: "blur(0.5px)", transform: "translateY(0.08em) scaleY(1)", offset: 0.72 },
    { opacity: 0.9, filter: "blur(0px)", transform: "translateY(-0.01em) scaleY(1)", offset: 0.86 },
    { opacity: 1, filter: "blur(0px)", transform: "translateY(0) scaleY(1)" },
  ],
})

export const slotText: AnimationEffect = {
  ...effect,
  animate(groups, config) {
    const strips = groups.map((layers, index) =>
      layers
        .filter(({ text }) => text.trim())
        .map((layer) => {
          const element = document.createElement("span")
          element.className = "tm-slot-reel"
          Object.assign(element.style, {
            position: "absolute",
            inset: "0",
            textAlign: "center",
            whiteSpace: "pre",
            lineHeight: "1",
          })
          element.textContent = Array.from(
            { length: 7 },
            (_, step) => (index * 3 + step * 7) % 10,
          ).join("\n")
          layer.element.style.overflow = "hidden"
          layer.element.append(element)
          return { ...layer, element }
        }),
    )
    return [
      ...effect.animate(originalLayers(groups), config),
      ...animateSequence(strips, config, () => [
        { opacity: 0.88, transform: "translateY(0)", easing: "steps(6, jump-end)" },
        { opacity: 0.88, transform: "translateY(-6em)", offset: 0.76 },
        { opacity: 0, transform: "translateY(-6em)", offset: 0.82 },
      ]),
    ]
  },
}
