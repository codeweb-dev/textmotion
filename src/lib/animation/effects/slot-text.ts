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
  timing: { duration: 620, stagger: 36, easing: "smooth" },
  frames: ({ intensity }) => [
    {
      opacity: 0,
      filter: `blur(${0.7 * intensity}px)`,
      transform: `translateY(${0.7 * intensity}em) scaleY(0.96)`,
    },
    { opacity: 0, filter: "blur(0.5px)", transform: "translateY(0.12em) scaleY(1)", offset: 0.48 },
    { opacity: 1, filter: "blur(0px)", transform: "translateY(0) scaleY(1)", offset: 0.84 },
    { opacity: 1, filter: "blur(0px)", transform: "translateY(0) scaleY(1)" },
  ],
})

export const slotText: AnimationEffect = {
  ...effect,
  animate(groups, config) {
    const strips = groups.map((layers, index) =>
      layers.map((layer) => {
        const element = document.createElement("span")
        Object.assign(element.style, {
          position: "absolute",
          inset: "0",
          textAlign: "center",
          lineHeight: "1.05",
        })
        element.textContent = Array.from(
          { length: 3 },
          (_, offset) => (index + offset + 4) % 10,
        ).join("\n")
        layer.element.style.overflow = "hidden"
        layer.element.append(element)
        return { ...layer, element }
      }),
    )
    return [
      ...effect.animate(originalLayers(groups), config),
      ...animateSequence(strips, config, () => [
        { opacity: 0.56 * Math.min(config.intensity, 1), transform: "translateY(0)" },
        { opacity: 0, transform: `translateY(${-2.3 * config.intensity}em)`, offset: 0.58 },
        { opacity: 0, transform: `translateY(${-2.3 * config.intensity}em)` },
      ]),
    ]
  },
}
