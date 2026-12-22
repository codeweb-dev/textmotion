import { defaults, type AnimationConfig, type AnimationProperty } from "../config"
import { animateSequence } from "../native"
import type { AnimationEffect, TextLayer } from "../types"

type Sequence = Pick<
  AnimationEffect,
  "id" | "name" | "category" | "description" | "previewText" | "unit"
> & {
  timing: Partial<AnimationConfig>
  controls?: readonly ("easing" | "intensity" | "fromText")[]
  frames: (config: AnimationConfig, index: number, count: number, layer: TextLayer) => Keyframe[]
}

export function sequence({
  timing,
  controls = ["easing", "intensity"],
  frames,
  ...effect
}: Sequence): AnimationEffect {
  const properties: AnimationProperty[] = [
    "duration",
    "delay",
    "speed",
    "direction",
    "repeat",
    "loop",
    "trigger",
    ...controls,
  ]
  if (effect.unit !== "text") properties.splice(2, 0, "stagger")
  return {
    ...effect,
    kinds: ["entrance"],
    defaults: { ...defaults, ...timing },
    properties,
    source: { entry: `src/lib/animation/effects/${effect.id}.ts`, dependencies: [] },
    animate: (groups, config) =>
      animateSequence(groups, config, (layer, index) =>
        frames(config, index, groups.length, layer),
      ),
  }
}

export function directionSign({ direction }: AnimationConfig) {
  return direction === "reverse" ? -1 : 1
}

export function originalLayers(groups: TextLayer[][]) {
  return groups.map((layers) =>
    layers.map((layer) => ({
      ...layer,
      element: layer.element.firstElementChild as HTMLElement,
    })),
  )
}
