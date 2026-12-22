import { directionSign, sequence } from "./sequence"

export const comicGlitch = sequence({
  id: "comic-glitch",
  name: "Comic Glitch",
  category: "Distortion",
  description: "An off-register print stamp jumps diagonally, then the ink lines up.",
  previewText: "Plot twist!",
  unit: "text",
  timing: { duration: 610 },
  frames: (config) => {
    const slant = directionSign(config) * config.intensity
    return [
      { transform: "skewX(0) scale(0.96)", textShadow: "0 0 transparent" },
      {
        transform: `skewX(${-12 * slant}deg) scale(1.06)`,
        textShadow: `${slant * 5}px ${config.intensity * 4}px #999`,
        offset: 0.25,
        easing: "steps(1, jump-end)",
      },
      {
        transform: `skewX(${4 * slant}deg) scale(1.01)`,
        textShadow: `${-slant * 2}px ${config.intensity}px #888`,
        offset: 0.52,
      },
      { transform: "skewX(0) scale(1)", textShadow: "0 0 transparent" },
    ]
  },
})
