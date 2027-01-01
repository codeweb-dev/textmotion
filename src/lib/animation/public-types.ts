export type CubicBezier = [number, number, number, number]
export type EasingPreset =
  "linear" | "ease-in" | "ease-out" | "ease-in-out" | "smooth" | "spring" | "elastic" | "custom"

export type TextUnit = "character" | "word" | "line" | "text"

export type AnimationConfig = {
  duration: number
  delay: number
  stagger: number
  easing: EasingPreset
  customBezier?: CubicBezier
  speed: number
  direction: "forward" | "reverse"
  repeat: number
  loop: boolean
  trigger: "manual" | "visible" | "interaction"
  intensity: number
  fromText: string
  phase: "entrance" | "exit"
  unit?: TextUnit
}

export type PlaybackStatus =
  "ready" | "playing" | "paused" | "suspended" | "finished" | "reduced" | "static"

export type PlaybackControls = {
  play: () => void
  pause: () => void
  resume: () => void
  replay: () => void
  reset: () => void
  activate: () => void
}

export type PlaybackOptions<Config = Partial<AnimationConfig>> = {
  config?: Config
  locale?: string
  forceReducedMotion?: boolean
  suspendWhenHidden?: boolean
  onStatus?: (status: PlaybackStatus) => void
}

export type MountedTextMotion = {
  controls: PlaybackControls
  dispose: () => void
}
