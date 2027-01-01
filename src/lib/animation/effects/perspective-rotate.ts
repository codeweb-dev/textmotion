import { directionSign, sequence } from "./sequence"

export const perspectiveRotate = sequence({
  id: "perspective-rotate",
  name: "Perspective Rotate",
  category: "Transformation",
  description: "The phrase rotates into view as a single plane anchored to one edge.",
  previewText: "Look from another angle.",
  unit: "text",
  timing: { duration: 920, easing: "ease-in-out" },
  frames: (config) => {
    const sign = directionSign(config)
    const hinge = sign > 0 ? "0% 50%" : "100% 50%"
    return [
      {
        opacity: 0,
        transformOrigin: hinge,
        filter: `blur(${1.4 * config.intensity}px)`,
        transform: `perspective(520px) translateX(${sign * -0.035 * config.intensity}em) rotateY(${sign * Math.min(68, 50 * config.intensity)}deg) rotateZ(${sign * -3 * config.intensity}deg) scale(0.97)`,
      },
      {
        opacity: 0.9,
        transformOrigin: hinge,
        filter: "blur(0px)",
        transform: "perspective(520px) translateX(0) rotateY(0deg) rotateZ(0deg) scale(1.006)",
        offset: 0.76,
      },
      {
        opacity: 1,
        transformOrigin: hinge,
        filter: "blur(0px)",
        transform: "perspective(520px) translateX(0) rotateY(0deg) rotateZ(0deg) scale(1)",
      },
    ]
  },
})
