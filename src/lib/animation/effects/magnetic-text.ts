import { sequence } from "./sequence"

export const magneticText = sequence({
  id: "magnetic-text",
  name: "Magnetic Text",
  category: "Motion",
  description:
    "A pull through the center draws tilted words inward and brings them into alignment.",
  previewText: "Come a little closer.",
  unit: "word",
  timing: { duration: 840, stagger: 40, easing: "smooth" },
  frames: ({ intensity }, index, count) => {
    const pull = 0.55 * ((2 * index + 1 - count) / count) * intensity
    return [
      {
        opacity: 0,
        filter: `blur(${1.2 * intensity}px)`,
        transform: `translate(${pull}em, ${Math.abs(pull) * -0.7}em) rotate(${pull * 19}deg) scale(0.96)`,
      },
      {
        opacity: 0.92,
        filter: "blur(0px)",
        transform: `translateX(${-pull * 0.13}em) rotate(${-pull * 2}deg) scale(1.012)`,
        offset: 0.7,
      },
      { opacity: 1, filter: "blur(0px)", transform: "translateX(0) rotate(0) scale(1)" },
    ]
  },
})
