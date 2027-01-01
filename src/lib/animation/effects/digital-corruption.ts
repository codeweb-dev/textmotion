import { directionSign, sequence } from "./sequence"

export const digitalCorruption = sequence({
  id: "digital-corruption",
  name: "Digital Corruption",
  category: "Distortion",
  description: "Rectangular blocks momentarily slip out of alignment like dropped packets.",
  previewText: "Packet recovered.\nConnection stable.",
  unit: "word",
  timing: { duration: 640, stagger: 44, easing: "linear" },
  controls: ["intensity"],
  frames: (config, index) => {
    const shift = directionSign(config) * config.intensity * (index % 2 ? -1 : 1)
    const step = "steps(1, jump-end)"
    return [
      {
        opacity: 1,
        transform: "translateX(0) scaleX(1)",
        clipPath: "inset(-20% -4%)",
        easing: step,
      },
      {
        opacity: 0.74,
        transform: `translateX(${shift * 0.2}em) scaleX(0.96)`,
        clipPath: "inset(18% -4% 17%)",
        offset: 0.21,
        easing: step,
      },
      {
        opacity: 1,
        transform: `translateX(${-shift * 0.09}em) scaleX(1.02)`,
        clipPath: "inset(-20% -4% 28%)",
        offset: 0.44,
        easing: step,
      },
      {
        opacity: 1,
        transform: "translateX(0) scaleX(1)",
        clipPath: "inset(-20% -4%)",
        offset: 0.58,
      },
      { opacity: 1, transform: "translateX(0) scaleX(1)" },
    ]
  },
})
