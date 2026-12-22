import { sequence } from "./sequence"

export const magneticText = sequence({
  id: "magnetic-text",
  name: "Magnetic Text",
  category: "Motion",
  description:
    "A pull through the center draws tilted words inward and brings them into alignment.",
  previewText: "Come a little closer.",
  unit: "word",
  timing: { duration: 740, stagger: 36 },
  frames: ({ intensity }, index, count) => {
    const pull = 0.55 * ((2 * index + 1 - count) / count) * intensity
    return [
      {
        opacity: 0,
        transform: `translate(${pull}em, ${Math.abs(pull) * -0.7}em) rotate(${pull * 25}deg)`,
      },
      {
        opacity: 1,
        transform: `translateX(${-pull * 0.18}em) rotate(${-pull * 3}deg)`,
        offset: 0.64,
      },
      { opacity: 1, transform: "translateX(0) rotate(0)" },
    ]
  },
})
