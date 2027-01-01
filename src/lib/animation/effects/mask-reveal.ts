import { sequence } from "./sequence"

export const maskReveal = sequence({
  id: "mask-reveal",
  name: "Mask Reveal",
  category: "Reveal",
  description: "A clean horizontal aperture opens across each line.",
  previewText: "Beyond the frame.",
  unit: "line",
  timing: { duration: 780, stagger: 108, easing: "smooth" },
  controls: ["easing"],
  frames: ({ direction, intensity }) => {
    const sign = direction === "forward" ? 1 : -1
    return [
      {
        clipPath: direction === "forward" ? "inset(-30% 100% -30% 0)" : "inset(-30% 0 -30% 100%)",
        opacity: 0.72,
        transform: `translateX(${-sign * 0.045 * intensity}em)`,
      },
      {
        clipPath: direction === "forward" ? "inset(-30% 42% -30% 0)" : "inset(-30% 0 -30% 42%)",
        opacity: 0.92,
        transform: `translateX(${sign * 0.012 * intensity}em)`,
        offset: 0.68,
      },
      { clipPath: "inset(-30% 0 -30% 0)", opacity: 1, transform: "translateX(0)" },
    ]
  },
})
