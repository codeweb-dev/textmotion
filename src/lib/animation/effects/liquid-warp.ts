import { directionSign, sequence } from "./sequence"

export const liquidWarp = sequence({
  id: "liquid-warp",
  name: "Liquid Warp",
  category: "Distortion",
  description: "A flowing bend shears the letterforms before the surface settles.",
  previewText: "A change of state.",
  unit: "character",
  timing: { duration: 980, stagger: 16, easing: "ease-in-out" },
  frames: (config, index) => {
    const sign = directionSign(config)
    const bend = Math.sin(index * 0.63) * config.intensity
    return [
      { transform: "skewY(0) scaleY(1) translateY(0)" },
      {
        transform: `skewY(${sign * bend * 15}deg) scaleY(${1 + bend * 0.1}) translateY(${bend * 0.14}em)`,
        filter: `blur(${Math.abs(bend) * 0.65}px)`,
        offset: 0.34,
      },
      {
        transform: `skewY(${-sign * bend * 6}deg) scaleY(${1 - bend * 0.035}) translateY(${-bend * 0.045}em)`,
        filter: `blur(${Math.abs(bend) * 0.2}px)`,
        offset: 0.7,
      },
      { transform: "skewY(0) scaleY(1) translateY(0)", filter: "blur(0px)" },
    ]
  },
})
