import { sequence } from "./sequence"

export const inkReveal = sequence({
  id: "ink-reveal",
  name: "Ink Reveal",
  category: "Reveal",
  description: "An uneven edge spreads from a corner, like ink finding paper.",
  previewText: "A mark on paper.",
  unit: "text",
  timing: { duration: 860 },
  controls: ["easing"],
  frames: ({ direction }) => {
    const edge = (points: readonly [number, number][]) => {
      const polygon = points.map(([x, y]) => `${direction === "forward" ? x : 100 - x}% ${y}%`)
      return `polygon(${polygon.join(", ")})`
    }
    return [
      {
        clipPath: edge([
          [0, -15],
          [0, -15],
          [0, 25],
          [0, 50],
          [0, 75],
          [0, 115],
          [0, 115],
        ]),
      },
      {
        clipPath: edge([
          [0, -15],
          [65, -15],
          [54, 25],
          [42, 50],
          [49, 75],
          [22, 115],
          [0, 115],
        ]),
        offset: 0.42,
      },
      {
        clipPath: edge([
          [0, -15],
          [104, -15],
          [104, 25],
          [104, 50],
          [104, 75],
          [104, 115],
          [0, 115],
        ]),
      },
    ]
  },
})
