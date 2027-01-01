import { directionSign, sequence } from "./sequence"

export const inkBleed = sequence({
  id: "ink-bleed",
  name: "Ink Bleed",
  category: "Visual effects",
  description: "Ink pools along the edges of the letters before drying to a crisp impression.",
  previewText: "Fresh off the press.",
  unit: "text",
  timing: { duration: 1040, easing: "ease-in-out" },
  frames: (config) => {
    const bleed = (scale: number) => {
      const intensity = config.intensity * scale
      return `${directionSign(config) * intensity}px ${intensity * 0.75}px ${intensity * 1.45}px rgb(15 15 15 / 30%), ${-intensity}px ${intensity}px ${intensity * 0.8}px rgb(15 15 15 / 24%)`
    }
    return [
      { opacity: 0.78, textShadow: bleed(0), filter: "blur(0.35px)" },
      { opacity: 1, textShadow: bleed(2.5), filter: "blur(0.8px)", offset: 0.42 },
      { opacity: 1, textShadow: bleed(0.8), filter: "blur(0.2px)", offset: 0.76 },
      { opacity: 1, textShadow: bleed(0), filter: "blur(0px)" },
    ]
  },
})
