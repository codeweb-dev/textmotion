import { blurReveal } from "./effects/blur-reveal"
import { characterScramble } from "./effects/character-scramble"
import { elasticReveal } from "./effects/elastic-reveal"
import { softReveal } from "./effects/soft-reveal"
import { typewriter } from "./effects/typewriter"
import { wave } from "./effects/wave"
import { defineAnimation } from "./player"

export const animationRegistry = [
  defineAnimation(softReveal),
  defineAnimation(blurReveal),
  defineAnimation(typewriter),
  defineAnimation(wave),
  defineAnimation(characterScramble),
  defineAnimation(elasticReveal),
] as const

export type RegisteredAnimation = (typeof animationRegistry)[number]
