import {
  defaultCustomBezier,
  normalizeBezier,
  normalizeConfig,
  type AnimationConfig,
  type AnimationProperty,
} from "./config"
import type { AnimationEffect, TextUnit } from "./types"
import { getSupportedUnits, resolveUnit } from "./units"

export function getActiveUnit(effect: AnimationEffect, config: Partial<AnimationConfig>): TextUnit {
  return resolveUnit(effect.id, effect.unit, config.unit)
}

export function getEffectiveProperties(
  effect: AnimationEffect,
  activeUnit: TextUnit,
): readonly AnimationProperty[] {
  const supportedUnits = getSupportedUnits(effect.id, effect.unit)
  const list = effect.properties.filter((property) => {
    if (property === "stagger" && activeUnit === "text") return false
    return true
  })
  if (supportedUnits.length > 1 && activeUnit !== "text" && !list.includes("stagger")) {
    const delayIndex = list.indexOf("delay")
    const insertAt = delayIndex >= 0 ? delayIndex + 1 : 1
    list.splice(insertAt, 0, "stagger")
  }
  return list
}

export function normalizeEffectConfig(
  effect: AnimationEffect,
  partial: Partial<AnimationConfig>,
): AnimationConfig {
  const base = normalizeConfig(effect.defaults, partial)
  const unit = resolveUnit(effect.id, effect.unit, partial.unit)
  const next: AnimationConfig = { ...base }
  if (unit !== effect.unit) next.unit = unit
  else delete next.unit
  if (!effect.properties.includes("easing")) {
    next.easing = effect.defaults.easing
    delete next.customBezier
  } else if (next.easing === "custom") {
    next.customBezier = normalizeBezier(next.customBezier ?? defaultCustomBezier)
  } else {
    delete next.customBezier
  }
  if (!effect.properties.includes("phase")) next.phase = effect.defaults.phase
  if (!effect.properties.includes("fromText")) next.fromText = effect.defaults.fromText
  return next
}
