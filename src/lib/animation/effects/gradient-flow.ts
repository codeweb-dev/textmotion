import { directionSign, sequence } from "./sequence"

export const gradientFlow = sequence({
  id: "gradient-flow",
  name: "Gradient Flow",
  category: "Visual effects",
  description: "Broad diagonal tones flow across the letterforms like light over brushed metal.",
  previewText: "Light changes everything.",
  unit: "text",
  timing: { duration: 1500, easing: "linear" },
  frames: (config, _, __, { element }) => {
    const tone = Math.round(36 + Math.min(config.intensity * 49, 64))
    Object.assign(element.style, {
      backgroundImage: `linear-gradient(120deg, currentColor 22%, rgb(${tone} ${tone} ${tone}) 45%, #4e4e4e 55%, currentColor 78%)`,
      backgroundSize: "260% 100%",
      backgroundClip: "text",
      webkitTextFillColor: "transparent",
    })
    const start = directionSign(config) > 0 ? "100%" : "0%"
    const end = directionSign(config) > 0 ? "0%" : "100%"
    return [
      { backgroundPosition: `${start} 0`, opacity: 0.88 },
      { backgroundPosition: "50% 0", opacity: 1, offset: 0.52 },
      { backgroundPosition: `${end} 0`, opacity: 0.96 },
    ]
  },
})
