import { directionSign, sequence } from "./sequence"

export const jitter = sequence({
  id: "jitter",
  name: "Jitter",
  category: "Distortion",
  description: "A tight, damped registration tremor settles within a few pixels.",
  previewText: "Steady now.",
  unit: "word",
  timing: { duration: 440, stagger: 37, easing: "linear" },
  controls: ["intensity"],
  frames: (config) => {
    const shift = directionSign(config) * config.intensity
    return [0, -2, 1.6, -0.8, 0.4, 0, 0].map((x, index) => ({
      offset: [0, 0.15, 0.26, 0.42, 0.56, 0.7, 1][index],
      transform: `translate(${x * shift}px, ${Math.abs(x) * 0.5 * config.intensity}px)`,
    }))
  },
})
