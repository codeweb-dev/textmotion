import { sequence } from "./sequence"

export const tracking = sequence({
  id: "tracking",
  name: "Tracking",
  category: "Visual effects",
  description: "The letter spacing opens briefly, then returns to the font’s natural metrics.",
  previewText: "Give it some space.",
  unit: "character",
  timing: { duration: 820, stagger: 0, easing: "ease-in-out" },
  frames: ({ intensity }, index, count) => {
    const distance = ((2 * index + 1 - count) / count) * Math.min(count * 0.022, 0.38) * intensity
    return [
      { transform: `translateX(${distance}em)`, opacity: 0.7 },
      { transform: "translateX(0)", opacity: 1 },
    ]
  },
})
