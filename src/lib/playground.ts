import {
  defaultCustomBezier,
  easings,
  normalizeBezier,
  numberLimits,
  type AnimationConfig,
  type CubicBezier,
  type EasingPreset,
} from "./animation/config"
import { animationDefinitions } from "./animation/definitions"
import type { AnimationEffect, TextUnit } from "./animation/types"
import { getActiveUnit, getEffectiveProperties, normalizeEffectConfig } from "./animation/options"
import { getSupportedUnits } from "./animation/units"

export { getActiveUnit, getEffectiveProperties, normalizeEffectConfig } from "./animation/options"

export type TextAlignment = "left" | "center" | "right"
export type FontWeightValue = 400 | 500 | 600 | 700 | 800

export type CanvasConfig = {
  fontSize: number
  fontWeight: FontWeightValue
  align: TextAlignment
  color: string
  background: string
  width: number
  height: number
}

export const defaultCanvas: CanvasConfig = {
  fontSize: 40,
  fontWeight: 600,
  align: "center",
  color: "#0f0f0f",
  background: "#f6f6f6",
  width: 0,
  height: 320,
}

export const canvasLimits = {
  fontSize: { min: 16, max: 72, step: 2 },
  width: { min: 240, max: 960, step: 10 },
  height: { min: 180, max: 600, step: 10 },
}

export const fontWeightOptions: readonly FontWeightValue[] = [400, 500, 600, 700, 800]

export const widthPresets = [
  { label: "Full", value: 0 },
  { label: "320px", value: 320 },
  { label: "480px", value: 480 },
  { label: "640px", value: 640 },
] as const

export const surfacePresets = [
  { label: "Muted", color: "#0f0f0f", background: "#f6f6f6" },
  { label: "Paper", color: "#0f0f0f", background: "#ffffff" },
  { label: "Ink", color: "#ffffff", background: "#0f0f0f" },
  { label: "Charcoal", color: "#f4f4f4", background: "#202020" },
  { label: "Graphite", color: "#141414", background: "#e5e5e5" },
] as const

export const DEFAULT_PLAYGROUND_EFFECT_ID = "blur-reveal"
export const PLAYGROUND_STORAGE_KEY = "textmotion.playground.v1"

const HEX_COLOR_PATTERN = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/
const VALID_ALIGNMENTS: readonly TextAlignment[] = ["left", "center", "right"]
const VALID_DIRECTIONS = ["forward", "reverse"] as const
const VALID_TRIGGERS = ["manual", "visible", "interaction"] as const
const VALID_PHASES = ["entrance", "exit"] as const
const MAX_URL_TEXT_LENGTH = 512
const MAX_URL_FROM_LENGTH = 256
const MAX_STORED_TEXT_LENGTH = 2048

export function sanitizeHexColor(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback
  const trimmed = value.trim()
  const withHash = trimmed.startsWith("#") ? trimmed : `#${trimmed}`
  if (!HEX_COLOR_PATTERN.test(withHash)) return fallback
  if (withHash.length === 4) {
    const [, r, g, b] = withHash
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase()
  }
  return withHash.toLowerCase()
}

function relativeLuminance(hex: string) {
  const clean = sanitizeHexColor(hex, "#000000").slice(1)
  const channels = [0, 2, 4].map((index) => {
    const srgb = parseInt(clean.slice(index, index + 2), 16) / 255
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!
}

export function getContrastRatio(foreground: string, background: string): number {
  const a = relativeLuminance(foreground)
  const b = relativeLuminance(background)
  const light = Math.max(a, b)
  const dark = Math.min(a, b)
  return Math.round(((light + 0.05) / (dark + 0.05)) * 10) / 10
}

function sanitizeText(value: unknown, maxLength: number): string | undefined {
  if (typeof value !== "string") return undefined
  // Strip control characters except tab (9), LF (10), and CR (13).
  let cleaned = ""
  for (const char of value) {
    const code = char.codePointAt(0) ?? 0
    if (code === 9 || code === 10 || code === 13 || (code >= 32 && code !== 127)) {
      if (cleaned.length + char.length > maxLength) break
      cleaned += char
    }
  }
  return cleaned
}

function clampFinite(value: unknown, min: number, max: number): number | undefined {
  const parsed = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN
  if (!Number.isFinite(parsed)) return undefined
  return Math.min(max, Math.max(min, parsed))
}

export function findEffectDefinition(id: string | null | undefined): AnimationEffect | undefined {
  if (!id) return undefined
  return animationDefinitions.find((effect) => effect.id === id)
}

export function normalizeCanvas(partial: Partial<CanvasConfig>): CanvasConfig {
  const fontSize = clampFinite(
    partial.fontSize,
    canvasLimits.fontSize.min,
    canvasLimits.fontSize.max,
  )
  const widthRaw =
    partial.width === 0
      ? 0
      : clampFinite(partial.width, canvasLimits.width.min, canvasLimits.width.max)
  const height = clampFinite(partial.height, canvasLimits.height.min, canvasLimits.height.max)
  const fontWeight = fontWeightOptions.includes(partial.fontWeight as FontWeightValue)
    ? (partial.fontWeight as FontWeightValue)
    : defaultCanvas.fontWeight
  const align = VALID_ALIGNMENTS.includes(partial.align as TextAlignment)
    ? (partial.align as TextAlignment)
    : defaultCanvas.align
  return {
    fontSize: fontSize !== undefined ? Math.round(fontSize) : defaultCanvas.fontSize,
    fontWeight,
    align,
    color: sanitizeHexColor(partial.color, defaultCanvas.color),
    background: sanitizeHexColor(partial.background, defaultCanvas.background),
    width: widthRaw !== undefined ? Math.round(widthRaw) : defaultCanvas.width,
    height: height !== undefined ? Math.round(height) : defaultCanvas.height,
  }
}

export function getChangedEffectConfig(
  effect: AnimationEffect,
  config: AnimationConfig,
): Partial<AnimationConfig> {
  const normalized = normalizeEffectConfig(effect, config)
  const activeUnit = getActiveUnit(effect, normalized)
  const properties = getEffectiveProperties(effect, activeUnit)
  const changed: Partial<AnimationConfig> = {}
  const target = changed as Record<string, unknown>

  if (activeUnit !== effect.unit) changed.unit = activeUnit
  for (const key of properties) {
    if (key === "customBezier" || key === "unit") continue
    if (key === "easing") {
      if (normalized.easing !== effect.defaults.easing) changed.easing = normalized.easing
      if (normalized.easing === "custom") {
        changed.customBezier = normalizeBezier(normalized.customBezier ?? defaultCustomBezier)
      }
      continue
    }
    if (normalized[key] !== effect.defaults[key]) target[key] = normalized[key]
  }
  return changed
}

export type PlaygroundState = {
  animationId: string
  text: string
  config: AnimationConfig
  canvas: CanvasConfig
}

export function buildPlaygroundSearch(
  effect: AnimationEffect,
  text: string,
  config: AnimationConfig,
  canvas?: Partial<CanvasConfig>,
): string {
  const params = new URLSearchParams()
  params.set("animation", effect.id)
  const safeText = sanitizeText(text, MAX_URL_TEXT_LENGTH)
  if (safeText !== undefined && safeText !== effect.previewText) params.set("text", safeText)

  const changed = getChangedEffectConfig(effect, config)
  if (changed.unit) params.set("unit", changed.unit)
  if (changed.duration !== undefined) params.set("duration", String(changed.duration))
  if (changed.delay !== undefined) params.set("delay", String(changed.delay))
  if (changed.stagger !== undefined) params.set("stagger", String(changed.stagger))
  if (changed.speed !== undefined) params.set("speed", String(changed.speed))
  if (changed.repeat !== undefined) params.set("repeat", String(changed.repeat))
  if (changed.intensity !== undefined) params.set("intensity", String(changed.intensity))
  if (changed.easing !== undefined) params.set("easing", changed.easing)
  if (changed.customBezier !== undefined) params.set("bezier", changed.customBezier.join(","))
  if (changed.direction !== undefined) params.set("direction", changed.direction)
  if (changed.loop !== undefined) params.set("loop", changed.loop ? "1" : "0")
  if (changed.trigger !== undefined) params.set("trigger", changed.trigger)
  if (changed.phase !== undefined) params.set("phase", changed.phase)
  if (changed.fromText !== undefined) {
    params.set("from", sanitizeText(changed.fromText, MAX_URL_FROM_LENGTH) ?? "")
  }

  if (canvas) {
    const normalizedCanvas = normalizeCanvas(canvas)
    if (normalizedCanvas.fontSize !== defaultCanvas.fontSize) {
      params.set("size", String(normalizedCanvas.fontSize))
    }
    if (normalizedCanvas.fontWeight !== defaultCanvas.fontWeight) {
      params.set("weight", String(normalizedCanvas.fontWeight))
    }
    if (normalizedCanvas.align !== defaultCanvas.align) params.set("align", normalizedCanvas.align)
    if (normalizedCanvas.color !== defaultCanvas.color) {
      params.set("color", normalizedCanvas.color.slice(1))
    }
    if (normalizedCanvas.background !== defaultCanvas.background) {
      params.set("bg", normalizedCanvas.background.slice(1))
    }
    if (normalizedCanvas.width !== defaultCanvas.width)
      params.set("w", String(normalizedCanvas.width))
    if (normalizedCanvas.height !== defaultCanvas.height) {
      params.set("h", String(normalizedCanvas.height))
    }
  }

  return `?${params.toString()}`
}

export function buildPlaygroundUrl(
  effect: AnimationEffect,
  text: string,
  config: AnimationConfig,
  canvas?: Partial<CanvasConfig>,
): string {
  return `/playground/${buildPlaygroundSearch(effect, text, config, canvas)}`
}

export function parsePlaygroundSearch(search: string): {
  state: PlaygroundState
  hasParams: boolean
  warning?: string
} {
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search)
  const keys = Array.from(params.keys())
  if (!keys.length) {
    const fallback = findEffectDefinition(DEFAULT_PLAYGROUND_EFFECT_ID)!
    return {
      state: {
        animationId: fallback.id,
        text: fallback.previewText,
        config: { ...fallback.defaults },
        canvas: { ...defaultCanvas },
      },
      hasParams: false,
    }
  }

  const warnings: string[] = []
  const requestedId = params.get("animation")
  let effect = findEffectDefinition(requestedId)
  if (!effect) {
    effect = findEffectDefinition(DEFAULT_PLAYGROUND_EFFECT_ID)!
    if (requestedId) warnings.push(`Unknown animation "${requestedId}" — showing ${effect.name}.`)
  }

  const rawText = params.get("text")
  const text =
    rawText !== null
      ? (sanitizeText(rawText, MAX_URL_TEXT_LENGTH) ?? effect.previewText)
      : effect.previewText

  const partial: Partial<AnimationConfig> = {}
  const supportedUnits = getSupportedUnits(effect.id, effect.unit)
  const requestedUnit = params.get("unit")
  if (requestedUnit !== null) {
    if (supportedUnits.includes(requestedUnit as TextUnit)) {
      partial.unit = requestedUnit as TextUnit
    } else {
      warnings.push("Ignored an unsupported segmentation setting from the link.")
    }
  }

  for (const key of Object.keys(numberLimits) as (keyof typeof numberLimits)[]) {
    const raw = params.get(key)
    if (raw === null) continue
    const clamped = clampFinite(raw, numberLimits[key].min, numberLimits[key].max)
    if (clamped === undefined) {
      warnings.push(`Ignored an invalid ${key} value from the link.`)
      continue
    }
    if (
      key === "stagger" ||
      key === "duration" ||
      key === "delay" ||
      key === "speed" ||
      key === "repeat" ||
      key === "intensity"
    ) {
      partial[key] = key === "repeat" ? Math.round(clamped) : clamped
    }
  }

  const easing = params.get("easing")
  if (easing !== null) {
    if (effect.properties.includes("easing") && Object.hasOwn(easings, easing)) {
      partial.easing = easing as EasingPreset
    } else {
      warnings.push("Ignored an unsupported easing value from the link.")
    }
  }

  const bezier = params.get("bezier")
  if (bezier !== null && effect.properties.includes("easing")) {
    const parts = bezier.split(",").map((item) => Number(item))
    if (parts.length === 4 && parts.every(Number.isFinite)) {
      partial.customBezier = normalizeBezier(parts as CubicBezier)
      if (easing === null) partial.easing = "custom"
    } else {
      warnings.push("Ignored an invalid cubic Bézier curve from the link.")
    }
  }

  const direction = params.get("direction")
  if (
    direction !== null &&
    VALID_DIRECTIONS.includes(direction as (typeof VALID_DIRECTIONS)[number])
  ) {
    partial.direction = direction as AnimationConfig["direction"]
  }

  const loop = params.get("loop")
  if (loop === "1" || loop === "true") partial.loop = true
  else if (loop === "0" || loop === "false") partial.loop = false

  const trigger = params.get("trigger")
  if (trigger !== null && VALID_TRIGGERS.includes(trigger as (typeof VALID_TRIGGERS)[number])) {
    partial.trigger = trigger as AnimationConfig["trigger"]
  }

  const phase = params.get("phase")
  if (
    phase !== null &&
    effect.properties.includes("phase") &&
    VALID_PHASES.includes(phase as (typeof VALID_PHASES)[number])
  ) {
    partial.phase = phase as AnimationConfig["phase"]
  }

  const from = params.get("from")
  if (from !== null && effect.properties.includes("fromText")) {
    partial.fromText = sanitizeText(from, MAX_URL_FROM_LENGTH) ?? effect.defaults.fromText
  }

  const canvasPartial: Partial<CanvasConfig> = {}
  const size = params.get("size")
  if (size !== null) {
    const value = clampFinite(size, canvasLimits.fontSize.min, canvasLimits.fontSize.max)
    if (value !== undefined) canvasPartial.fontSize = value
  }
  const weight = params.get("weight")
  if (weight !== null) {
    const value = Number(weight)
    if (fontWeightOptions.includes(value as FontWeightValue)) {
      canvasPartial.fontWeight = value as FontWeightValue
    }
  }
  const align = params.get("align")
  if (align !== null && VALID_ALIGNMENTS.includes(align as TextAlignment)) {
    canvasPartial.align = align as TextAlignment
  }
  const color = params.get("color")
  if (color !== null) {
    const sanitized = sanitizeHexColor(color, "")
    if (sanitized) canvasPartial.color = sanitized
    else warnings.push("Ignored an invalid text color from the link.")
  }
  const bg = params.get("bg")
  if (bg !== null) {
    const sanitized = sanitizeHexColor(bg, "")
    if (sanitized) canvasPartial.background = sanitized
    else warnings.push("Ignored an invalid background color from the link.")
  }
  const width = params.get("w")
  if (width !== null) {
    const value =
      width === "0" ? 0 : clampFinite(width, canvasLimits.width.min, canvasLimits.width.max)
    if (value !== undefined) canvasPartial.width = value
  }
  const height = params.get("h")
  if (height !== null) {
    const value = clampFinite(height, canvasLimits.height.min, canvasLimits.height.max)
    if (value !== undefined) canvasPartial.height = value
  }

  return {
    state: {
      animationId: effect.id,
      text,
      config: normalizeEffectConfig(effect, partial),
      canvas: normalizeCanvas(canvasPartial),
    },
    hasParams: true,
    warning: warnings.length ? warnings.join(" ") : undefined,
  }
}

export function loadPlaygroundState(): PlaygroundState | null {
  try {
    const raw = window.localStorage.getItem(PLAYGROUND_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Record<string, unknown>
    if (parsed.version !== 1 || typeof parsed.animationId !== "string") return null
    const effect = findEffectDefinition(parsed.animationId)
    if (!effect) return null
    const text =
      typeof parsed.text === "string"
        ? (sanitizeText(parsed.text, MAX_STORED_TEXT_LENGTH) ?? effect.previewText)
        : effect.previewText
    const rawConfig =
      parsed.config && typeof parsed.config === "object"
        ? (parsed.config as Partial<AnimationConfig>)
        : {}
    const rawCanvas =
      parsed.canvas && typeof parsed.canvas === "object"
        ? (parsed.canvas as Partial<CanvasConfig>)
        : {}
    return {
      animationId: effect.id,
      text,
      config: normalizeEffectConfig(effect, rawConfig),
      canvas: normalizeCanvas(rawCanvas),
    }
  } catch {
    return null
  }
}

export function savePlaygroundState(state: PlaygroundState) {
  try {
    window.localStorage.setItem(
      PLAYGROUND_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        animationId: state.animationId,
        text: sanitizeText(state.text, MAX_STORED_TEXT_LENGTH) ?? "",
        config: state.config,
        canvas: state.canvas,
      }),
    )
  } catch {
    // Storage may be unavailable or full in restricted browsing contexts.
  }
}

export function clearPlaygroundState() {
  try {
    window.localStorage.removeItem(PLAYGROUND_STORAGE_KEY)
  } catch {
    // Ignore storage removal errors.
  }
}
