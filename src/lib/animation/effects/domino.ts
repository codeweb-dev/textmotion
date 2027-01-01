import { directionSign, sequence } from "./sequence"

export const domino = sequence({
  id: "domino",
  name: "Domino",
  category: "Motion",
  description: "Letters tip from one foot to the next in a quick chain reaction.",
  previewText: "One thing leads on.",
  unit: "character",
  timing: { duration: 520, stagger: 44, easing: "ease-in-out" },
  frames: (config) => {
    const angle = 21 * config.intensity * directionSign(config)
    return [
      {
        transformOrigin: "50% 91%",
        transform: "perspective(220px) translateY(0.035em) rotate(0deg) scale(0.98)",
        opacity: 0.68,
      },
      {
        transformOrigin: "50% 91%",
        transform: `perspective(220px) translateY(-0.015em) rotate(${angle}deg) scale(1.02)`,
        opacity: 1,
        offset: 0.42,
      },
      {
        transformOrigin: "50% 91%",
        transform: `perspective(220px) translateY(0) rotate(${-angle * 0.12}deg) scale(1)`,
        opacity: 1,
        offset: 0.78,
      },
      {
        transformOrigin: "50% 91%",
        transform: "perspective(220px) translateY(0) rotate(0deg) scale(1)",
        opacity: 1,
      },
    ]
  },
})
