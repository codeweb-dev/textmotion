import { sequence } from "./sequence"

export const rollingLetters = sequence({
  id: "rolling-letters",
  name: "Rolling Letters",
  category: "Typing",
  description: "Letters roll forward on a horizontal axis like a drum display.",
  previewText: "Roll the credits.",
  unit: "character",
  timing: { duration: 480, stagger: 45 },
  frames: ({ intensity }) => [
    {
      opacity: 0,
      transform: `perspective(180px) translateY(0.35em) rotateX(${-95 * Math.min(1.4, intensity)}deg)`,
    },
    { opacity: 1, transform: "perspective(180px) translateY(0) rotateX(12deg)", offset: 0.72 },
    { opacity: 1, transform: "perspective(180px) translateY(0) rotateX(0deg)" },
  ],
})
