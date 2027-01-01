import { directionSign, sequence } from "./sequence"

export const comicGlitch = sequence({
  id: "comic-glitch",
  name: "Comic Glitch",
  category: "Distortion",
  description: "An off-register print stamp jumps diagonally, then the ink lines up.",
  previewText: "Plot twist!",
  unit: "text",
  timing: { duration: 660, easing: "ease-out" },
  frames: (config) => {
    const slant = directionSign(config) * config.intensity
    return [
      {
        transform: "translate(0, 0) skewX(0) scale(0.985)",
        textShadow: "0 0 transparent",
        opacity: 0.84,
      },
      {
        transform: `translate(${-slant * 2}px, ${-config.intensity}px) skewX(${-8 * slant}deg) scale(1.035)`,
        textShadow: `${slant * 3}px ${config.intensity * 2.5}px #999`,
        opacity: 1,
        offset: 0.25,
        easing: "steps(1, jump-end)",
      },
      {
        transform: `translate(${slant}px, 0) skewX(${3 * slant}deg) scale(1.008)`,
        textShadow: `${-slant * 1.3}px ${config.intensity * 0.7}px #888`,
        opacity: 0.96,
        offset: 0.52,
      },
      { transform: "translate(0, 0) skewX(0) scale(1)", textShadow: "0 0 transparent", opacity: 1 },
    ]
  },
})
