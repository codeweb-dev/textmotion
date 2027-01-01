import { getActiveUnit, getEffectiveProperties, normalizeEffectConfig } from "./options"
import { createPlayback } from "./playback"
import type { AnimationConfig, MountedTextMotion, PlaybackOptions } from "./public-types"
import type { AnimationEffect } from "./types"

export function bindAnimation(effect: AnimationEffect) {
  return function mountTextMotion(
    root: HTMLElement,
    options: PlaybackOptions = {},
  ): MountedTextMotion {
    const source = root.querySelector<HTMLElement>(":scope > .tm-source")
    const overlay = root.querySelector<HTMLElement>(":scope > .tm-overlay")
    if (!source || !overlay) throw new TypeError("Text Motion requires a text source and overlay.")

    const { config = {}, locale, forceReducedMotion = false, suspendWhenHidden, onStatus } = options
    const unit = getActiveUnit(effect, config)
    const properties = new Set<keyof AnimationConfig>(getEffectiveProperties(effect, unit))
    if (properties.has("easing")) properties.add("customBezier")
    properties.add("unit")
    const supported = Object.fromEntries(
      Object.entries(config).filter(([key]) => properties.has(key as keyof AnimationConfig)),
    )
    return createPlayback(
      source,
      overlay,
      effect,
      normalizeEffectConfig(effect, supported),
      forceReducedMotion,
      locale ?? source.closest<HTMLElement>("[lang]")?.lang ?? undefined,
      onStatus ?? (() => {}),
      suspendWhenHidden,
    )
  }
}
