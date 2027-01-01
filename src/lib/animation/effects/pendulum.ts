import { directionSign, sequence } from "./sequence"

export const pendulum = sequence({
  id: "pendulum",
  name: "Pendulum",
  category: "Motion",
  description: "The phrase swings from an overhead pivot and comes gently to rest.",
  previewText: "Find your balance.",
  unit: "text",
  timing: { duration: 1080, easing: "ease-in-out" },
  frames: (config) => {
    const angle = 12 * config.intensity * directionSign(config)
    const pivot = "50% -85%"
    return [
      {
        transformOrigin: pivot,
        transform: `translateX(${angle * 0.018}em) rotate(${angle}deg) scale(0.985)`,
        opacity: 0.76,
      },
      {
        transformOrigin: pivot,
        transform: `translateX(${-angle * 0.0076}em) rotate(${-angle * 0.42}deg) scale(1.004)`,
        opacity: 1,
        offset: 0.48,
      },
      {
        transformOrigin: pivot,
        transform: `translateX(${angle * 0.002}em) rotate(${angle * 0.11}deg) scale(1)`,
        opacity: 1,
        offset: 0.76,
      },
      { transformOrigin: pivot, transform: "translateX(0) rotate(0deg) scale(1)", opacity: 1 },
    ]
  },
})
