import { directionSign, sequence } from "./sequence"

export const spotlight = sequence({
  id: "spotlight",
  name: "Spotlight",
  category: "Visual effects",
  description:
    "A soft pool of contrast moves across the phrase and brings the whole line up with it.",
  previewText: "In the spotlight.",
  unit: "text",
  timing: { duration: 1320, easing: "ease-in-out" },
  frames: (config, _, __, { element }) => {
    const radius = 17 + Math.min(config.intensity * 13, 26)
    Object.assign(element.style, {
      backgroundImage: `radial-gradient(ellipse ${radius}% 88% at center, currentColor 12%, #636363 72%)`,
      backgroundSize: "180% 130%",
      backgroundClip: "text",
      webkitTextFillColor: "transparent",
    })
    return [
      { backgroundPosition: directionSign(config) > 0 ? "108% 50%" : "-8% 50%", opacity: 0.84 },
      { backgroundPosition: "54% 48%", opacity: 1, offset: 0.58 },
      { backgroundPosition: "46% 52%", opacity: 0.94, offset: 0.7 },
      { backgroundPosition: directionSign(config) > 0 ? "-8% 50%" : "108% 50%", opacity: 1 },
    ]
  },
})
