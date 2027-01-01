import { directionSign, sequence } from "./sequence"

export const colorSweep = sequence({
  id: "color-sweep",
  name: "Color Sweep",
  category: "Visual effects",
  description: "A crisp edge travels across the phrase, replacing graphite with ink.",
  previewText: "From graphite to ink.",
  unit: "text",
  timing: { duration: 1020, easing: "ease-in-out" },
  frames: (config, _, __, { element }) => {
    const tone = Math.round(26 + Math.min(config.intensity * 67, 77))
    Object.assign(element.style, {
      backgroundImage: `linear-gradient(${directionSign(config) > 0 ? "90deg" : "270deg"}, currentColor 49.5%, rgb(${tone} ${tone} ${tone}) 50.5%)`,
      backgroundSize: "210% 100%",
      backgroundClip: "text",
      webkitTextFillColor: "transparent",
    })
    return directionSign(config) > 0
      ? [
          { backgroundPosition: "100% 0", opacity: 0.88 },
          { backgroundPosition: "48% 0", opacity: 1, offset: 0.6 },
          { backgroundPosition: "0% 0", opacity: 1 },
        ]
      : [
          { backgroundPosition: "0% 0", opacity: 0.88 },
          { backgroundPosition: "52% 0", opacity: 1, offset: 0.6 },
          { backgroundPosition: "100% 0", opacity: 1 },
        ]
  },
})
