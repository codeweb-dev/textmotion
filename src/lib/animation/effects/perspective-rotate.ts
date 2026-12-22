import { directionSign, sequence } from "./sequence"

export const perspectiveRotate = sequence({
  id: "perspective-rotate",
  name: "Perspective Rotate",
  category: "Transformation",
  description: "The phrase rotates into view as a single plane anchored to one edge.",
  previewText: "Look from another angle.",
  unit: "text",
  timing: { duration: 780 },
  frames: (config) => {
    const sign = directionSign(config)
    const hinge = sign > 0 ? "0% 50%" : "100% 50%"
    return [
      {
        opacity: 0,
        transformOrigin: hinge,
        transform: `perspective(420px) rotateY(${sign * Math.min(74, 54 * config.intensity)}deg) rotateZ(${sign * -5 * config.intensity}deg)`,
      },
      {
        opacity: 1,
        transformOrigin: hinge,
        transform: "perspective(420px) rotateY(0deg) rotateZ(0deg)",
      },
    ]
  },
})
