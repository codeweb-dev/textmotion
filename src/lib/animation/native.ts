import { resolveEasing, type AnimationConfig } from "./config"
import type { TextLayer } from "./types"

export function staggerOffset(index: number, count: number, config: AnimationConfig) {
  return (config.direction === "reverse" ? count - 1 - index : index) * config.stagger
}

export function animateSequence(
  groups: TextLayer[][],
  config: AnimationConfig,
  frames: (layer: TextLayer, index: number) => Keyframe[],
) {
  const cycle = config.duration + (groups.length - 1) * config.stagger
  return groups.flatMap((layers, index) => {
    const start = staggerOffset(index, groups.length, config)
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
