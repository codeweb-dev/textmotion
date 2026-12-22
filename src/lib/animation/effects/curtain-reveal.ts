import { directionSign, sequence } from "./sequence"

export const curtainReveal = sequence({
  id: "curtain-reveal",
  name: "Curtain Reveal",
  category: "Reveal",
  description: "Lines rise from behind a fixed baseline, like titles on a stage.",
  previewText: "The stage is yours.\nHouse lights down.",
  unit: "line",
  timing: { duration: 660, stagger: 130 },
  frames: (config) => {
    const sign = directionSign(config)
    return [
      {
        transform: `translateY(${sign * 90 * config.intensity}%)`,
        clipPath: sign > 0 ? "inset(-25% -5% 100% -5%)" : "inset(100% -5% -25% -5%)",
      },
      {
        transform: "translateY(0%)",
        clipPath: sign > 0 ? "inset(-25% -5% 0% -5%)" : "inset(0% -5% -25% -5%)",
      },
    ]
  },
})
