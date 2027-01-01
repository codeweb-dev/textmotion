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
  timing: { duration: 900, easing: "ease-in-out", fromText: "Dream it up." },
  controls: ["easing", "intensity", "fromText"],
  frames: ({ intensity }) => [
    { opacity: 0, filter: "blur(0px)", transform: "translateY(0.035em) scaleX(0.94)" },
    {
      opacity: 0,
      filter: `blur(${3 * intensity}px)`,
      transform: "translateY(0.035em) scaleX(0.94)",
      offset: 0.24,
    },
    {
      opacity: 0.86,
      filter: "blur(0.5px)",
      transform: "translateY(-0.008em) scaleX(1.015)",
      offset: 0.76,
    },
    { opacity: 1, filter: "blur(0px)", transform: "translateY(0) scaleX(1)" },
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
        { opacity: 1, transform: "translateY(0) scaleX(1)", filter: "blur(0px)" },
        {
          opacity: 0.86,
          transform: `translateY(-0.025em) scaleX(${1 - 0.14 * config.intensity})`,
          filter: `blur(${4.5 * config.intensity}px)`,
          offset: 0.48,
        },
        {
          opacity: 0,
          transform: `translateY(-0.04em) scaleX(${1 - 0.14 * config.intensity})`,
          filter: `blur(${6 * config.intensity}px)`,
        },
      ]),
    ]
  },
}
