import { directionSign, sequence } from "./sequence"

export const signalInterference = sequence({
  id: "signal-interference",
  name: "Signal Interference",
  category: "Distortion",
  description: "Fine scan lines roll through the phrase and fade as the signal stabilizes.",
  previewText: "Stay tuned.",
  unit: "text",
  timing: { duration: 860, easing: "linear" },
  frames: (config, _, __, { element }) => {
    const gap = 0.15 * Math.min(config.intensity, 1.8)
    element.style.maskImage = `repeating-linear-gradient(#000 0 0.15em, rgb(0 0 0 / 45%) 0.15em ${0.15 + gap}em)`
    element.style.maskSize = "100% 150%"
    return [
      { maskPosition: "0% 0%", opacity: 0.68, transform: "translateY(0.025em)" },
      {
        maskPosition: `0% ${directionSign(config) * 78}%`,
        opacity: 0.94,
        transform: "translateY(-0.006em)",
        offset: 0.79,
      },
      {
        maskPosition: `0% ${directionSign(config) * 100}%`,
        maskImage: "linear-gradient(#000, #000)",
        opacity: 1,
        transform: "translateY(0)",
      },
    ]
  },
})
