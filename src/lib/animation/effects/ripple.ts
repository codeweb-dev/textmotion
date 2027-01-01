import { sequence } from "./sequence"

export const ripple = sequence({
  id: "ripple",
  name: "Ripple",
  category: "Motion",
  description: "A pulse travels across the letters, briefly changing their scale.",
  previewText: "Small moves spread.",
  unit: "character",
  timing: { duration: 650, stagger: 31, easing: "ease-in-out" },
  frames: ({ intensity }) => [
    { transform: "translateY(0) scale(1)", opacity: 0.84 },
    {
      transform: `translateY(${-0.035 * intensity}em) scale(${1 + 0.14 * intensity})`,
      opacity: 1,
      offset: 0.38,
    },
    {
      transform: `translateY(${0.012 * intensity}em) scale(${1 - 0.035 * intensity})`,
      opacity: 0.94,
      offset: 0.7,
    },
    { transform: "translateY(0) scale(1)", opacity: 1 },
  ],
})
