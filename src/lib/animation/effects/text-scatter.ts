import { sequence } from "./sequence"

export const textScatter = sequence({
  id: "text-scatter",
  name: "Text Scatter",
  category: "Transformation",
  description: "A compact burst sends letters away from the baseline, then draws them back.",
  previewText: "Pieces fall into place.",
  unit: "character",
  timing: { duration: 780, stagger: 10, easing: "linear" },
  controls: ["intensity"],
  frames: ({ intensity }, index, count) => {
    const x = ((2 * index + 1 - count) / count) * 0.83 * intensity
    const y = (index % 2 ? 0.43 : -0.43) * intensity
    const home = { transform: "translate(0, 0) rotate(0deg)", opacity: 1 }
    return [
      { ...home, easing: "cubic-bezier(0.2, 0.75, 0.3, 1)" },
      {
        transform: `translate(${x}em, ${y}em) rotate(${x * 19}deg)`,
        opacity: 0.64,
        offset: 0.34,
        easing: "cubic-bezier(0.4, 0, 0.25, 1)",
      },
      home,
    ]
  },
})
