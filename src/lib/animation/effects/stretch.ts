import { directionSign, sequence } from "./sequence"

export const stretch = sequence({
  id: "stretch",
  name: "Stretch",
  category: "Distortion",
  description: "Letterforms grow tall and narrow, then ease back to their natural proportions.",
  previewText: "More room to grow.",
  unit: "text",
  timing: { duration: 860, easing: "ease-in-out" },
  frames: (config) => [
    {
      transformOrigin: directionSign(config) > 0 ? "50% 90%" : "50% 10%",
      transform: "translateY(0) scale(1, 1)",
      opacity: 1,
    },
    {
      transformOrigin: directionSign(config) > 0 ? "50% 90%" : "50% 10%",
      transform: `translateY(${directionSign(config) * -0.025 * config.intensity}em) scale(${1 - 0.11 * config.intensity}, ${1 + 0.3 * config.intensity})`,
      opacity: 0.88,
      offset: 0.38,
    },
    {
      transformOrigin: directionSign(config) > 0 ? "50% 90%" : "50% 10%",
      transform: "translateY(0) scale(1, 1)",
      opacity: 1,
      offset: 0.72,
    },
    {
      transformOrigin: directionSign(config) > 0 ? "50% 90%" : "50% 10%",
      transform: "scale(1, 1)",
    },
  ],
})
