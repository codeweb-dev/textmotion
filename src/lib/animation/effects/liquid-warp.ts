import { directionSign, sequence } from "./sequence"

export const liquidWarp = sequence({
  id: "liquid-warp",
  name: "Liquid Warp",
  category: "Distortion",
  description: "A flowing bend shears the letterforms before the surface settles.",
  previewText: "A change of state.",
  unit: "character",
  timing: { duration: 860, stagger: 18, easing: "ease-in-out" },
  frames: (config, index) => {
    const sign = directionSign(config)
    const bend = Math.sin(index * 0.63) * config.intensity
    return [
      { transform: "skewY(0) scaleY(1) translateY(0)" },
      {
        transform: `skewY(${sign * bend * 21}deg) scaleY(${1 + bend * 0.14}) translateY(${bend * 0.19}em)`,
        offset: 0.32,
      },
      {
        transform: `skewY(${-sign * bend * 9}deg) scaleY(${1 - bend * 0.06}) translateY(${-bend * 0.08}em)`,
        offset: 0.66,
      },
      { transform: "skewY(0) scaleY(1) translateY(0)" },
    ]
  },
})
