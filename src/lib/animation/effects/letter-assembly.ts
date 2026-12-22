import { sequence } from "./sequence"

export const letterAssembly = sequence({
  id: "letter-assembly",
  name: "Letter Assembly",
  category: "Transformation",
  description: "Characters glide in on short right-angle paths and lock to the baseline.",
  previewText: "Built piece by piece.",
  unit: "character",
  timing: { duration: 610, stagger: 43 },
  frames: ({ intensity }, index) => {
    const x = (index % 2 ? 0.65 : -0.65) * intensity
    const y = (index % 4 < 2 ? 0.42 : -0.42) * intensity
    return [
      { transform: `translate(${x}em, ${y}em)`, opacity: 0 },
      { transform: `translate(0em, ${y}em)`, opacity: 1, offset: 0.48 },
      { transform: "translate(0em, 0em)", opacity: 1 },
    ]
  },
})
