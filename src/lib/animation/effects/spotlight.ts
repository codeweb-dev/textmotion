import { directionSign, sequence } from "./sequence"

export const spotlight = sequence({
  id: "spotlight",
  name: "Spotlight",
  category: "Visual effects",
  description:
    "A soft pool of contrast moves across the phrase and brings the whole line up with it.",
  previewText: "In the spotlight.",
  unit: "text",
  timing: { duration: 1060, easing: "ease-in-out" },
  frames: (config, _, __, { element }) => {
    const radius = 17 + Math.min(config.intensity * 13, 26)
    Object.assign(element.style, {
      backgroundImage: `radial-gradient(ellipse ${radius}% 88% at center, currentColor 12%, #636363 72%)`,
      backgroundSize: "180% 130%",
      backgroundClip: "text",
      webkitTextFillColor: "transparent",
    })
    return [
      { backgroundPosition: directionSign(config) > 0 ? "108% 50%" : "-8% 50%" },
      { backgroundPosition: "50% 50%", offset: 0.6 },
      { backgroundPosition: directionSign(config) > 0 ? "-8% 50%" : "108% 50%" },
    ]
  },
})
