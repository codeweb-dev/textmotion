import { animationDefinitions } from "./definitions"
import { defineAnimation } from "./player"

export const animationRegistry = animationDefinitions.map(defineAnimation)

export type RegisteredAnimation = (typeof animationRegistry)[number]

export const referenceAnimations = [
  "soft-reveal",
  "blur-reveal",
  "typewriter",
  "wave",
  "character-scramble",
  "elastic-reveal",
].map((id) => animationRegistry.find((effect) => effect.id === id)!)
