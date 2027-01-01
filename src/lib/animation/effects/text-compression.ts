import { directionSign, sequence } from "./sequence"

export const textCompression = sequence({
  id: "text-compression",
  name: "Text Compression",
  category: "Transformation",
  description: "The text compacts toward one edge and unfolds in place.",
  previewText: "Make it fit.",
  unit: "text",
  timing: { duration: 800, easing: "ease-in-out" },
  frames: (config) => {
    const origin = directionSign(config) > 0 ? "0% 50%" : "100% 50%"
    return [
      {
        transformOrigin: origin,
        transform: `translateX(${directionSign(config) * -0.025 * config.intensity}em) scaleX(${1 - 0.3 * config.intensity}) scaleY(0.97)`,
        opacity: 0.76,
      },
      {
        transformOrigin: origin,
        transform: `translateX(${directionSign(config) * 0.008 * config.intensity}em) scaleX(1.008) scaleY(1.005)`,
        opacity: 1,
        offset: 0.78,
      },
      { transformOrigin: origin, transform: "translateX(0) scaleX(1) scaleY(1)", opacity: 1 },
    ]
  },
})
