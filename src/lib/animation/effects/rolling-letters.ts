import { sequence } from "./sequence"

export const rollingLetters = sequence({
  id: "rolling-letters",
  name: "Rolling Letters",
  category: "Typing",
  description: "Letters roll forward on a horizontal axis like a drum display.",
  previewText: "Roll the credits.",
  unit: "character",
  timing: { duration: 560, stagger: 42, easing: "smooth" },
  frames: ({ intensity }) => [
    {
      opacity: 0,
      filter: `blur(${1.2 * intensity}px)`,
      transform: `perspective(180px) translateY(0.42em) scale(0.94) rotateX(${-96 * Math.min(1.3, intensity)}deg)`,
    },
    {
      opacity: 0.9,
      filter: "blur(0px)",
      transform: "perspective(180px) translateY(-0.025em) scale(1.01) rotateX(8deg)",
      offset: 0.76,
    },
    {
      opacity: 1,
      filter: "blur(0px)",
      transform: "perspective(180px) translateY(0) scale(1) rotateX(0deg)",
    },
  ],
})
