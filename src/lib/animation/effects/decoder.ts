import { sequence } from "./sequence"

export const decoder = sequence({
  id: "decoder",
  name: "Decoder",
  category: "Typing",
  description: "Three horizontal bands lock into place to decode each word.",
  previewText: "Message recovered.",
  unit: "word",
  timing: { duration: 720, stagger: 102, easing: "linear" },
  controls: [],
  frames: () => [
    {
      opacity: 0,
      filter: "blur(1px)",
      transform: "translateY(0.045em)",
      clipPath: "polygon(-5% 12%, 105% 12%, 105% 23%, -5% 23%)",
      easing: "steps(1, jump-end)",
    },
    {
      opacity: 0.62,
      filter: "blur(0.7px)",
      clipPath: "polygon(-5% 12%, 105% 12%, 105% 23%, -5% 23%)",
      offset: 0.18,
      easing: "steps(1, jump-end)",
    },
    {
      opacity: 0.84,
      filter: "blur(0.25px)",
      clipPath: "polygon(-5% 12%, 105% 12%, 105% 57%, -5% 57%)",
      offset: 0.36,
      easing: "steps(1, jump-end)",
    },
    {
      opacity: 1,
      filter: "blur(0px)",
      transform: "translateY(0)",
      clipPath: "polygon(-5% -20%, 105% -20%, 105% 120%, -5% 120%)",
      offset: 0.62,
    },
    { opacity: 1, filter: "blur(0px)", transform: "translateY(0)" },
  ],
})
