import { sequence } from "./sequence"

export const tracking = sequence({
  id: "tracking",
  name: "Tracking",
  category: "Visual effects",
  description: "The letter spacing opens briefly, then returns to the font’s natural metrics.",
  previewText: "Give it some space.",
  unit: "character",
  timing: { duration: 980, stagger: 0, easing: "ease-in-out" },
  frames: ({ intensity }, index, count) => {
    const distance = ((2 * index + 1 - count) / count) * Math.min(count * 0.022, 0.38) * intensity
    return [
      {
        transform: `translateX(${distance}em) rotate(${distance * 2.2}deg) scale(0.985)`,
        opacity: 0.74,
      },
      {
        transform: `translateX(${distance * -0.08}em) rotate(${distance * -0.3}deg) scale(1.004)`,
        opacity: 1,
        offset: 0.78,
      },
      { transform: "translateX(0) rotate(0deg) scale(1)", opacity: 1 },
    ]
  },
})
