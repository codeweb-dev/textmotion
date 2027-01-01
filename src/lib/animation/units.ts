import type { TextUnit } from "./types"

export const unitLabels: Record<TextUnit, string> = {
  character: "Character",
  word: "Word",
  line: "Line",
  text: "Whole text",
}

const supportedUnitsById: Readonly<Record<string, readonly TextUnit[]>> = {
  "soft-reveal": ["text", "line", "word", "character"],
  "blur-reveal": ["line", "word", "character", "text"],
  "mask-reveal": ["line", "word", "character", "text"],
  "curtain-reveal": ["line", "word", "character", "text"],
  "ink-reveal": ["text"],
  "line-reveal": ["line", "word", "text"],
  "focus-reveal": ["text"],
  "split-reveal": ["word", "line", "character"],
  typewriter: ["character", "word", "line"],
  "character-scramble": ["character"],
  terminal: ["word", "character", "line"],
  "rolling-letters": ["character", "word", "line"],
  decoder: ["word", "character", "line", "text"],
  "slot-text": ["character"],
  wave: ["word", "character", "line"],
  "elastic-reveal": ["text", "line", "word", "character"],
  "floating-letters": ["character", "word", "line"],
  "magnetic-text": ["word", "character", "line"],
  ripple: ["character", "word", "line"],
  pendulum: ["text", "line"],
  domino: ["character", "word", "line"],
  "chromatic-glitch": ["text"],
  "digital-corruption": ["word", "character", "line", "text"],
  "liquid-warp": ["character", "word", "line"],
  stretch: ["text", "line", "word", "character"],
  "comic-glitch": ["text"],
  "signal-interference": ["text"],
  jitter: ["word", "character", "line", "text"],
  "word-morph": ["text"],
  "letter-flip": ["character", "word", "line"],
  "perspective-rotate": ["text", "line"],
  "text-scatter": ["character", "word", "line"],
  "letter-assembly": ["character", "word", "line"],
  "text-compression": ["text", "line", "word"],
  "gradient-flow": ["text"],
  shimmer: ["text"],
  tracking: ["character", "word"],
  spotlight: ["text"],
  "ink-bleed": ["text", "line", "word"],
  "color-sweep": ["text"],
}

export function getSupportedUnits(id: string, fallback: TextUnit): readonly TextUnit[] {
  const units = supportedUnitsById[id]
  if (!units || units.length === 0) return [fallback]
  return units.includes(fallback) ? units : [fallback, ...units]
}

export function resolveUnit(id: string, fallback: TextUnit, requested?: TextUnit): TextUnit {
  if (!requested) return fallback
  return getSupportedUnits(id, fallback).includes(requested) ? requested : fallback
}
