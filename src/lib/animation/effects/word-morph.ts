import { animateSequence } from "../native"
import { segmentText } from "../segments"
import type { AnimationEffect, TextLayer } from "../types"
import { sequence } from "./sequence"

const effect = sequence({
  id: "word-morph",
  name: "Word Morph",
  category: "Transformation",
  description: "The starting phrase dissolves as new graphemes flip into the final wording.",
  previewText: "Make it real.",
  unit: "text",
  timing: { duration: 920, stagger: 26, easing: "ease-in-out", fromText: "Dream it up." },
  controls: ["easing", "intensity", "fromText"],
  frames: () => [],
})

export const wordMorph: AnimationEffect = {
  ...effect,
  animate(groups, config) {
    const previous: TextLayer[][] = []
    const next: TextLayer[][] = []

    for (const layer of groups.flat()) {
      const oldPhrase = document.createElement("span")
      oldPhrase.className = "tm-morph-old"
      oldPhrase.dir = "auto"
      oldPhrase.textContent = config.fromText
      Object.assign(oldPhrase.style, {
        position: "absolute",
        inset: "0",
        whiteSpace: "pre-wrap",
      })

      const newPhrase = document.createElement("span")
      newPhrase.className = "tm-morph-target"
      newPhrase.dir = "auto"
      Object.assign(newPhrase.style, {
        position: "relative",
        display: "block",
        whiteSpace: "pre-wrap",
      })
      const target = layer.text.length <= 512 ? segmentText(layer.text, "character") : []
      // shortcut: phrase-level motion above 160 graphemes or 512 UTF-16 units; revisit for long per-letter morphing.
      if (layer.text.length > 512 || target.length > 160) {
        newPhrase.textContent = layer.text
        next.push([{ element: newPhrase, text: layer.text }])
      } else {
        for (const { text } of target) {
          if (/^\r?\n$/u.test(text)) {
            newPhrase.append(document.createTextNode(text))
            continue
          }
          const letter = document.createElement("span")
          letter.className = "tm-morph-cell"
          letter.textContent = text
          Object.assign(letter.style, {
            display: "inline-block",
            transformOrigin: "50% 80%",
            backfaceVisibility: "hidden",
          })
          newPhrase.append(letter)
          if (text.trim()) next.push([{ element: letter, text }])
        }
      }

      layer.element.replaceChildren(oldPhrase, newPhrase)
      layer.element.style.position = "relative"
      layer.element.style.whiteSpace = "pre-wrap"
      previous.push([{ element: oldPhrase, text: config.fromText }])
    }

    const offsets = next.map(
      (_, index) =>
        (config.direction === "reverse" ? next.length - index - 1 : index) * config.stagger,
    )
    const cycle = config.duration + Math.max(0, ...offsets)
    const intensity = Math.min(1.5, config.intensity)
    return [
      ...animateSequence(previous, { ...config, duration: cycle, stagger: 0 }, () => [
        { opacity: 1, filter: "blur(0px)", transform: "scale(1)" },
        { opacity: 0.72, filter: "blur(0.25px)", transform: "translateY(-0.18em)", offset: 0.16 },
        {
          opacity: 0,
          filter: "blur(1.4px)",
          transform: "translateY(-0.85em) scale(0.98)",
          offset: 0.34,
        },
        {
          opacity: 0,
          filter: `blur(${2 * intensity}px)`,
          transform: "translateY(-0.85em) scale(0.98)",
        },
      ]),
      ...animateSequence(next, config, () => [
        {
          opacity: 0,
          filter: `blur(${1.2 * intensity}px)`,
          transform: `perspective(180px) rotateX(${-82 * intensity}deg) translateY(0.28em)`,
        },
        {
          opacity: 0.9,
          filter: "blur(0.2px)",
          transform: `perspective(180px) rotateX(${8 * intensity}deg) translateY(-0.01em)`,
          offset: 0.38,
        },
        {
          opacity: 1,
          filter: "blur(0px)",
          transform: "perspective(180px) rotateX(0deg) translateY(0)",
        },
      ]),
    ]
  },
}
