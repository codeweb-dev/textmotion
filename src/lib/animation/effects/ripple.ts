import { sequence } from "./sequence"

export const ripple = sequence({
  id: "ripple",
  name: "Ripple",
  category: "Motion",
  description: "A pulse travels across the letters, briefly changing their scale.",
  previewText: "Small moves spread.",
  unit: "character",
  timing: { duration: 530, stagger: 36, easing: "ease-in-out" },
  frames: ({ intensity }) => [
    { transform: "scale(1)", opacity: 1 },
    { transform: `scale(${1 + 0.16 * intensity})`, opacity: 1, offset: 0.42 },
    { transform: `scale(${1 - 0.045 * intensity})`, opacity: 0.9, offset: 0.72 },
    { transform: "scale(1)", opacity: 1 },
  ],
})
