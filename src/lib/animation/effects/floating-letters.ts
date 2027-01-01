import { sequence } from "./sequence"

export const floatingLetters = sequence({
  id: "floating-letters",
  name: "Floating Letters",
  category: "Motion",
  description: "Letters hover at alternating heights, then drift down to a common baseline.",
  previewText: "Lighter than air.",
  unit: "character",
  timing: { duration: 1040, stagger: 20, easing: "ease-in-out" },
  frames: ({ intensity }, index) => {
    const lift = ((index % 3) - 1) * 0.22 * intensity
    const tilt = (index % 2 ? 1 : -1) * 2.4 * intensity
    return [
      {
        opacity: 0,
        transform: `translateY(${lift - 0.26 * intensity}em) rotate(${tilt}deg) scale(0.97)`,
      },
      {
        opacity: 1,
        transform: `translateY(${lift}em) rotate(${tilt * 0.42}deg) scale(1.01)`,
        offset: 0.46,
      },
      { opacity: 1, transform: "translateY(0) rotate(0deg) scale(1)" },
    ]
  },
})
