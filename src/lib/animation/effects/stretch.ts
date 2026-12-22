import { directionSign, sequence } from "./sequence"

export const stretch = sequence({
  id: "stretch",
  name: "Stretch",
  category: "Distortion",
  description: "Letterforms grow tall and narrow, then ease back to their natural proportions.",
  previewText: "More room to grow.",
  unit: "text",
  timing: { duration: 760, easing: "ease-in-out" },
  frames: (config) => [
    {
      transformOrigin: directionSign(config) > 0 ? "50% 90%" : "50% 10%",
      transform: "scale(1, 1)",
    },
    {
      transformOrigin: directionSign(config) > 0 ? "50% 90%" : "50% 10%",
      transform: `scale(${1 - 0.14 * config.intensity}, ${1 + 0.36 * config.intensity})`,
      offset: 0.4,
    },
    {
      transformOrigin: directionSign(config) > 0 ? "50% 90%" : "50% 10%",
      transform: "scale(1, 1)",
    },
  ],
})
