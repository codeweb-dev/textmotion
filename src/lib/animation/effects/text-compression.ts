import { directionSign, sequence } from "./sequence"

export const textCompression = sequence({
  id: "text-compression",
  name: "Text Compression",
  category: "Transformation",
  description: "The text compacts toward one edge and unfolds in place.",
  previewText: "Make it fit.",
  unit: "text",
  timing: { duration: 660, easing: "ease-in-out" },
  frames: (config) => {
    const origin = directionSign(config) > 0 ? "0% 50%" : "100% 50%"
    return [
      {
        transformOrigin: origin,
        transform: `scaleX(${1 - 0.38 * config.intensity})`,
        opacity: 0.67,
      },
      { transformOrigin: origin, transform: "scaleX(1)", opacity: 1 },
    ]
  },
})
