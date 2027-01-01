import { animateSequence } from "../native"
import type { AnimationEffect } from "../types"
import { originalLayers, sequence } from "./sequence"

const symbols = "×+=:◊·"

const effect = sequence({
  id: "decoder",
  name: "Decoder",
  category: "Typing",
  description: "Temporary glyphs cycle through each character before the message resolves.",
  previewText: "Message recovered.",
  unit: "character",
  timing: { duration: 680, stagger: 32, easing: "linear" },
  controls: [],
  frames: () => [
    {
      opacity: 0,
      filter: "blur(0.7px)",
      transform: "translateY(0.025em) scale(0.98)",
    },
    {
      opacity: 0,
      filter: "blur(0.7px)",
      transform: "translateY(0.025em) scale(0.98)",
      offset: 0.72,
    },
    {
      opacity: 0.9,
      filter: "blur(0.2px)",
      transform: "translateY(-0.01em) scale(1.006)",
      offset: 0.86,
    },
    { opacity: 1, filter: "blur(0px)", transform: "translateY(0) scale(1)" },
  ],
})

export const decoder: AnimationEffect = {
  ...effect,
  animate(groups, config) {
    const decoys = Array.from({ length: 4 }, (_, step) =>
      groups.map((layers, index) =>
        layers
          .filter(({ text }) => text.trim())
          .map((layer) => {
            const element = document.createElement("span")
            element.className = "tm-decoy"
            element.textContent = symbols[(index * 3 + step) % symbols.length]!
            layer.element.append(element)
            return { ...layer, element }
          }),
      ),
    )
    return [
      ...effect.animate(originalLayers(groups), config),
      ...decoys.flatMap((layers, step) => {
        const start = 0.05 + step * 0.16
        const end = start + 0.14
        return animateSequence(layers, config, () => [
          { opacity: 0, transform: "translateY(0.025em)", easing: "steps(1, jump-end)" },
          { opacity: 0.9, transform: "translateY(0)", offset: start },
          { opacity: 0.9, offset: end },
          { opacity: 0, offset: end + 0.025 },
        ])
      }),
    ]
  },
}
