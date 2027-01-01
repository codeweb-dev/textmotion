import { animateSequence } from "../native"
import type { AnimationEffect } from "../types"
import { originalLayers, sequence } from "./sequence"

const effect = sequence({
  id: "terminal",
  name: "Terminal",
  category: "Typing",
  description: "A block cursor advances one word at a time before settling at the end.",
  previewText: "> sync all systems\n> access granted",
  unit: "word",
  timing: { duration: 360, stagger: 142, easing: "linear" },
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
    const cursors = groups.map((layers) =>
      layers.map((layer) => {
        const element = document.createElement("span")
        Object.assign(element.style, {
          position: "absolute",
          bottom: "0.12em",
          insetInlineEnd: "-0.18em",
          width: "0.15em",
          height: "0.64em",
          background: "currentColor",
        })
        layer.element.append(element)
        return { ...layer, element }
      }),
    )
    return [
      ...effect.animate(originalLayers(groups), config),
      ...animateSequence(cursors, config, () => [
        { opacity: 0, transform: "scaleY(0.72)", easing: "steps(1, jump-end)" },
        { opacity: 0.82, transform: "scaleY(1)", offset: 0.25, easing: "steps(1, jump-end)" },
        {
          opacity: 0,
          offset: Math.max(0.26, Math.min(1, config.stagger / config.duration + 0.25)),
        },
        { opacity: 0 },
      ]),
    ]
  },
}
