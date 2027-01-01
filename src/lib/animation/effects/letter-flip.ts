import { directionSign, sequence } from "./sequence"

export const letterFlip = sequence({
  id: "letter-flip",
  name: "Letter Flip",
  category: "Transformation",
  description: "Individual characters turn upright around their vertical axes.",
  previewText: "Turn a new page.",
  unit: "character",
  timing: { duration: 620, stagger: 34, easing: "smooth" },
  frames: (config) => [
    {
      transform: `perspective(220px) translateY(0.025em) scaleX(0.9) rotateY(${directionSign(config) * 88 * Math.min(1.2, config.intensity)}deg)`,
      opacity: 0,
      filter: "blur(1px)",
    },
    {
      transform: "perspective(220px) translateY(0) scaleX(1) rotateY(0deg)",
      opacity: 1,
      filter: "blur(0px)",
    },
  ],
})
