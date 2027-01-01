import { resolveEasing, type AnimationConfig } from "./config"
import type { TextLayer } from "./types"

export function staggerOffset(index: number, count: number, config: AnimationConfig) {
  return (config.direction === "reverse" ? count - 1 - index : index) * config.stagger
}

export function animateSequence(
  groups: TextLayer[][],
  config: AnimationConfig,
  frames: (layer: TextLayer, index: number) => Keyframe[],
  startOffsets?: number[],
) {
  const starts = groups.map(
    (_, index) => startOffsets?.[index] ?? staggerOffset(index, groups.length, config),
  )
  const cycle = config.duration + Math.max(0, ...starts)
  return groups.flatMap((layers, index) => {
    const start = starts[index]!
    return layers.flatMap((layer) => {
      const keyframes = frames(layer, index)
      if (!keyframes.length) return []
      const timed = keyframes.map((frame, number) => ({
        easing: resolveEasing(config),
        ...frame,
        offset:
          (start + (frame.offset ?? number / (keyframes.length - 1)) * config.duration) / cycle,
      }))
      if (start > 0) timed.unshift({ ...timed[0]!, offset: 0 })
      if (start + config.duration < cycle) timed.push({ ...timed[timed.length - 1]!, offset: 1 })
      const animation = layer.element.animate(timed, {
        delay: config.delay,
        duration: cycle,
        fill: "both",
        iterations: config.loop ? Infinity : config.repeat + 1,
      })
      animation.playbackRate = config.speed
      return [animation]
    })
  })
}
