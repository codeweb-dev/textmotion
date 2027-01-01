import { sequence } from "./sequence"

export const splitReveal = sequence({
  id: "split-reveal",
  name: "Split Reveal",
  category: "Reveal",
  description: "Alternating words meet in the middle from opposite sides.",
  previewText: "Two sides. One story.",
  unit: "word",
  timing: { duration: 760, stagger: 78, easing: "smooth" },
  frames: ({ intensity }, index, count) => {
    const sign = index < count / 2 ? -1 : 1
    const distance = (0.46 + 0.16 * Math.abs((2 * index + 1 - count) / count)) * intensity
    return [
      {
        opacity: 0,
        transform: `translateX(${sign * distance}em) rotate(${sign * 2.5 * intensity}deg) scale(0.97)`,
      },
      {
        opacity: 0.9,
        transform: `translateX(${-sign * 0.025 * intensity}em) rotate(0deg) scale(1.005)`,
        offset: 0.72,
      },
      { opacity: 1, transform: "translateX(0) rotate(0deg) scale(1)" },
    ]
  },
})
