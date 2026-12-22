import { sequence } from "./sequence"

export const maskReveal = sequence({
  id: "mask-reveal",
  name: "Mask Reveal",
  category: "Reveal",
  description: "A clean horizontal aperture opens across each line.",
  previewText: "Beyond the frame.",
  unit: "line",
  timing: { duration: 720, stagger: 100 },
  controls: ["easing"],
  frames: ({ direction }) => [
    { clipPath: direction === "forward" ? "inset(-30% 100% -30% 0)" : "inset(-30% 0 -30% 100%)" },
    { clipPath: "inset(-30% 0 -30% 0)" },
  ],
})
