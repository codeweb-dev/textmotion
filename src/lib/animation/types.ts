import type { AnimationConfig, AnimationProperty } from "./config"
import type { SplitUnit } from "./segments"

export type TextUnit = SplitUnit | "line" | "text"
export type AnimationCategory =
  "Reveal" | "Typing" | "Motion" | "Distortion" | "Transformation" | "Visual effects"
export type AnimationKind = "entrance" | "exit" | "continuous" | "interactive"

export type TextLayer = {
  element: HTMLElement
  text: string
}

export type AnimationEffect = {
  id: string
  name: string
  description: string
  category: AnimationCategory
  unit: TextUnit
  kinds: readonly AnimationKind[]
  defaults: AnimationConfig
  properties: readonly AnimationProperty[]
  previewText: string
  source: { entry: string; styles?: string; dependencies: readonly string[] }
  animate: (layers: TextLayer[][], config: AnimationConfig) => Animation[]
}
