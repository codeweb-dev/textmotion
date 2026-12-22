import { directionSign, sequence } from "./sequence"

export const domino = sequence({
  id: "domino",
  name: "Domino",
  category: "Motion",
  description: "Letters tip from one foot to the next in a quick chain reaction.",
  previewText: "One thing leads on.",
  unit: "character",
  timing: { duration: 420, stagger: 52 },
  frames: (config) => {
    const angle = 21 * config.intensity * directionSign(config)
    return [
      { transformOrigin: "50% 91%", transform: "rotate(0deg)", opacity: 0.72 },
      { transformOrigin: "50% 91%", transform: `rotate(${angle}deg)`, opacity: 1, offset: 0.4 },
      { transformOrigin: "50% 91%", transform: "rotate(0deg)", opacity: 1 },
    ]
  },
})
