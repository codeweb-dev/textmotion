import { directionSign, sequence } from "./sequence"

export const jitter = sequence({
  id: "jitter",
  name: "Jitter",
  category: "Distortion",
  description: "A tight, damped registration tremor settles within a few pixels.",
  previewText: "Steady now.",
  unit: "word",
  timing: { duration: 520, stagger: 34, easing: "linear" },
  controls: ["intensity"],
  frames: (config) => {
    const shift = directionSign(config) * config.intensity
    return [0, -1.8, 1.35, -0.62, 0.28, 0, 0].map((x, index) => ({
      offset: [0, 0.15, 0.26, 0.42, 0.56, 0.7, 1][index],
      transform: `translate(${x * shift}px, ${Math.abs(x) * 0.42 * config.intensity}px) rotate(${x * 0.22 * config.intensity}deg) scale(${1 + Math.abs(x) * 0.001})`,
    }))
  },
})
