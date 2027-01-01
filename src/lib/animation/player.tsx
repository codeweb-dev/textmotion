"use client"

import { normalizeConfig } from "./config"
import { createPlayback } from "./playback"
import { createTextAnimation } from "./react-api"
import type { AnimationEffect } from "./types"
import "./animation.css"

export type { TextAnimationProps } from "./react-api"

export function defineAnimation<const Effect extends AnimationEffect>(effect: Effect) {
  const Component = createTextAnimation(
    (root, { config, forceReducedMotion = false, locale, onStatus, suspendWhenHidden }) =>
      createPlayback(
        root.children[0] as HTMLElement,
        root.children[1] as HTMLElement,
        effect,
        normalizeConfig(effect.defaults, config ?? {}),
        forceReducedMotion,
        locale,
        onStatus ?? (() => {}),
        suspendWhenHidden,
      ),
    (config) => normalizeConfig(effect.defaults, config),
  )
  return { ...effect, Component }
}
