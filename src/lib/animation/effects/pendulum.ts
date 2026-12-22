import { directionSign, sequence } from "./sequence"

export const pendulum = sequence({
  id: "pendulum",
  name: "Pendulum",
  category: "Motion",
  description: "The phrase swings from an overhead pivot and comes gently to rest.",
  previewText: "Find your balance.",
  unit: "text",
  timing: { duration: 940, easing: "ease-in-out" },
  frames: (config) => {
    const angle = 12 * config.intensity * directionSign(config)
    const pivot = "50% -85%"
    return [
      { transformOrigin: pivot, transform: `rotate(${angle}deg)`, opacity: 0.72 },
      {
        transformOrigin: pivot,
        transform: `rotate(${-angle * 0.42}deg)`,
        opacity: 1,
        offset: 0.48,
      },
      { transformOrigin: pivot, transform: `rotate(${angle * 0.11}deg)`, opacity: 1, offset: 0.76 },
      { transformOrigin: pivot, transform: "rotate(0deg)", opacity: 1 },
    ]
  },
})
