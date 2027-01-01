import { sequence } from "./sequence"

export const letterAssembly = sequence({
  id: "letter-assembly",
  name: "Letter Assembly",
  category: "Transformation",
  description: "Characters glide in on short right-angle paths and lock to the baseline.",
  previewText: "Built piece by piece.",
  unit: "character",
  timing: { duration: 700, stagger: 38, easing: "smooth" },
  frames: ({ intensity }, index) => {
    const x = (index % 2 ? 0.65 : -0.65) * intensity
    const y = (index % 4 < 2 ? 0.42 : -0.42) * intensity
    return [
      {
        transform: `translate(${x}em, ${y}em) rotate(${x * 8}deg) scale(0.94)`,
        opacity: 0,
        filter: "blur(1px)",
      },
      {
        transform: `translate(0em, ${y}em) rotate(${x * 2}deg) scale(1.01)`,
        opacity: 0.92,
        filter: "blur(0px)",
        offset: 0.54,
      },
      { transform: "translate(0em, 0em) rotate(0deg) scale(1)", opacity: 1, filter: "blur(0px)" },
    ]
  },
})
