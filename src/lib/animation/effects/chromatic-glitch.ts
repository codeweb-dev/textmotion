import { directionSign, sequence } from "./sequence"

export const chromaticGlitch = sequence({
  id: "chromatic-glitch",
  name: "Chromatic Glitch",
  category: "Distortion",
  description: "Two light and dark channel offsets briefly separate and snap into register.",
  previewText: "Out of register.",
  unit: "text",
  timing: { duration: 520, easing: "linear" },
  controls: ["intensity"],
  frames: (config) => {
    const spread = (distance: number) => {
      const x = directionSign(config) * config.intensity * distance
      return `drop-shadow(${x}px 0 #9b9b9b) drop-shadow(${-x}px 0 #555)`
    }
    return [
      { filter: spread(0), easing: "steps(1, jump-end)" },
      { filter: spread(3), offset: 0.16 },
      { filter: spread(1), offset: 0.47, easing: "steps(1, jump-end)" },
      { filter: spread(-2.2), offset: 0.56 },
      { filter: spread(0), offset: 0.86 },
      { filter: spread(0) },
    ]
  },
})
