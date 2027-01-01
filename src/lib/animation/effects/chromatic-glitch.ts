import { directionSign, sequence } from "./sequence"

export const chromaticGlitch = sequence({
  id: "chromatic-glitch",
  name: "Chromatic Glitch",
  category: "Distortion",
  description: "Two light and dark channel offsets briefly separate and snap into register.",
  previewText: "Out of register.",
  unit: "text",
  timing: { duration: 580, easing: "linear" },
  controls: ["intensity"],
  frames: (config) => {
    const spread = (distance: number) => {
      const x = directionSign(config) * config.intensity * distance
      return `drop-shadow(${x}px 0 #9b9b9b) drop-shadow(${-x}px 0 #555)`
    }
    return [
      {
        filter: spread(0),
        transform: "translateX(0) scale(1)",
        opacity: 1,
        easing: "steps(1, jump-end)",
      },
      {
        filter: spread(3),
        transform: `translateX(${directionSign(config) * config.intensity * 1.5}px) scale(1.006)`,
        opacity: 0.88,
        offset: 0.16,
      },
      {
        filter: spread(1),
        transform: "translateX(0) scale(1)",
        opacity: 1,
        offset: 0.47,
        easing: "steps(1, jump-end)",
      },
      {
        filter: spread(-2.2),
        transform: `translateX(${directionSign(config) * config.intensity * -1}px) scale(0.998)`,
        opacity: 0.9,
        offset: 0.56,
      },
      { filter: spread(0), transform: "translateX(0) scale(1)", opacity: 1, offset: 0.86 },
      { filter: spread(0), transform: "translateX(0) scale(1)", opacity: 1 },
    ]
  },
})
