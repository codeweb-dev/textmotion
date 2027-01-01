import { directionSign, sequence } from "./sequence"

export const shimmer = sequence({
  id: "shimmer",
  name: "Shimmer",
  category: "Visual effects",
  description: "A narrow highlight catches the text for an instant, like a polished edge.",
  previewText: "A brief glint.",
  unit: "text",
  timing: { duration: 920, easing: "linear" },
  frames: (config, _, __, { element }) => {
    const tone = Math.round(50 + Math.min(config.intensity * 75, 95))
    Object.assign(element.style, {
      backgroundImage: `linear-gradient(104deg, currentColor 45%, #4a4a4a 48%, rgb(${tone} ${tone} ${tone}) 50%, currentColor 54%)`,
      backgroundSize: "300% 100%",
      backgroundClip: "text",
      webkitTextFillColor: "transparent",
    })
    return directionSign(config) > 0
      ? [
          { backgroundPosition: "100% 0", filter: "drop-shadow(0 0 0 currentColor)" },
          {
            backgroundPosition: "50% 0",
            filter: "drop-shadow(0 0 1.5px rgb(80 80 80 / 20%))",
            offset: 0.52,
          },
          { backgroundPosition: "0% 0", filter: "drop-shadow(0 0 0 currentColor)" },
        ]
      : [
          { backgroundPosition: "0% 0", filter: "drop-shadow(0 0 0 currentColor)" },
          {
            backgroundPosition: "50% 0",
            filter: "drop-shadow(0 0 1.5px rgb(80 80 80 / 20%))",
            offset: 0.52,
          },
          { backgroundPosition: "100% 0", filter: "drop-shadow(0 0 0 currentColor)" },
        ]
  },
})
