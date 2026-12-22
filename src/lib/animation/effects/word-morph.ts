import { animateSequence } from "../native"
import type { AnimationEffect } from "../types"
import { originalLayers, sequence } from "./sequence"

const effect = sequence({
  id: "word-morph",
  name: "Word Morph",
  category: "Transformation",
  description: "A starting phrase compresses and dissolves into the final phrase.",
  previewText: "Make it real.",
  unit: "text",
  timing: { duration: 740, easing: "ease-in-out", fromText: "Dream it up." },
  controls: ["easing", "intensity", "fromText"],
  frames: ({ intensity }) => [
    { opacity: 0, filter: "blur(0px)", transform: "scaleX(1.06)" },
    { opacity: 0, filter: `blur(${4 * intensity}px)`, offset: 0.27 },
    { opacity: 1, filter: "blur(0px)", transform: "scaleX(1)", offset: 0.82 },
    { opacity: 1 },
  ],
})

export const wordMorph: AnimationEffect = {
  ...effect,
  animate(groups, config) {
    const starting = groups.map((layers) =>
      layers.map((layer) => {
        const original = document.createElement("div")
        original.textContent = layer.text
        const element = document.createElement("div")
        element.dir = "auto"
        Object.assign(element.style, { position: "absolute", inset: "0", overflow: "clip" })
        element.textContent = config.fromText
        layer.element.replaceChildren(original, element)
        return { ...layer, element }
      }),
    )
    return [
      ...effect.animate(originalLayers(groups), config),
      ...animateSequence(starting, config, () => [
        { opacity: 1, transform: "scaleX(1)", filter: "blur(0px)" },
        {
          opacity: 0,
          transform: `scaleX(${1 - 0.22 * config.intensity})`,
          filter: `blur(${6 * config.intensity}px)`,
          offset: 0.59,
        },
        { opacity: 0 },
      ]),
    ]
  },
}
