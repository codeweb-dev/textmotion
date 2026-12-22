import { directionSign, sequence } from "./sequence"

export const letterFlip = sequence({
  id: "letter-flip",
  name: "Letter Flip",
  category: "Transformation",
  description: "Individual characters turn upright around their vertical axes.",
  previewText: "Turn a new page.",
  unit: "character",
  timing: { duration: 570, stagger: 36 },
  frames: (config) => [
    {
      transform: `perspective(180px) rotateY(${directionSign(config) * 91 * Math.min(1.25, config.intensity)}deg)`,
      opacity: 0,
    },
    { transform: "perspective(180px) rotateY(0deg)", opacity: 1 },
  ],
})
