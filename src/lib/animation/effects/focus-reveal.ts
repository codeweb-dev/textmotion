import { directionSign, sequence } from "./sequence"

export const focusReveal = sequence({
  id: "focus-reveal",
  name: "Focus Reveal",
  category: "Reveal",
  description: "A lens tightens around the phrase as the edges come into focus.",
  previewText: "Hold that thought.",
  unit: "text",
  timing: { duration: 820, easing: "ease-in-out" },
  frames: (config) => [
    {
      clipPath: `ellipse(12% 35% at ${50 - directionSign(config) * 31}% 50%)`,
      opacity: 0,
      transform: `scale(${1 + 0.075 * config.intensity})`,
    },
    { clipPath: "ellipse(54% 85% at 50% 50%)", opacity: 1, offset: 0.65 },
    { clipPath: "ellipse(80% 110% at 50% 50%)", opacity: 1, transform: "scale(1)" },
  ],
})
