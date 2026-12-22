import { sequence } from "./sequence"

export const splitReveal = sequence({
  id: "split-reveal",
  name: "Split Reveal",
  category: "Reveal",
  description: "Alternating words meet in the middle from opposite sides.",
  previewText: "Two sides. One story.",
  unit: "word",
  timing: { duration: 650, stagger: 65 },
  frames: ({ intensity }, index) => [
    { opacity: 0, transform: `translateX(${(index % 2 ? 1 : -1) * 0.8 * intensity}em)` },
    { opacity: 1, transform: "translateX(0)" },
  ],
})
