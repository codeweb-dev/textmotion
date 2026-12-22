import { sequence } from "./sequence"

export const floatingLetters = sequence({
  id: "floating-letters",
  name: "Floating Letters",
  category: "Motion",
  description: "Letters hover at alternating heights, then drift down to a common baseline.",
  previewText: "Lighter than air.",
  unit: "character",
  timing: { duration: 940, stagger: 18, easing: "ease-in-out" },
  frames: ({ intensity }, index) => {
    const lift = ((index % 3) - 1) * 0.28 * intensity
    return [
      { opacity: 0, transform: `translateY(${lift - 0.3 * intensity}em)` },
      { opacity: 1, transform: `translateY(${lift}em)`, offset: 0.42 },
      { opacity: 1, transform: "translateY(0)" },
    ]
  },
})
