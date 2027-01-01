"use client"

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ExternalLink,
  Link2,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Undo2,
} from "lucide-react"
import Link from "next/link"
import { AnimationSettings } from "@/components/animation-settings"
import { AnimationPicker } from "@/components/playground/animation-picker"
import { Button, IconButton } from "@/components/ui/button"
import { Integration } from "@/components/integration"
import { fieldClass, Input, Label } from "@/components/ui/fields"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/overlays"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Toggle,
} from "@/components/ui/selection"
import { ControlGroup } from "@/components/ui/specimens"
import type { AnimationConfig, AnimationProperty } from "@/lib/animation/config"
import type { PlaybackControls, PlaybackStatus } from "@/lib/animation/playback"
import { getPresetsForEffect } from "@/lib/animation/presets"
import { animationRegistry } from "@/lib/animation/registry"
import type { TextUnit } from "@/lib/animation/types"
import { getSupportedUnits, unitLabels } from "@/lib/animation/units"
import {
  buildPlaygroundUrl,
  canvasLimits,
  clearPlaygroundState,
  DEFAULT_PLAYGROUND_EFFECT_ID,
  defaultCanvas,
  fontWeightOptions,
  getActiveUnit,
  getContrastRatio,
  getEffectiveProperties,
  loadPlaygroundState,
  normalizeCanvas,
  normalizeEffectConfig,
  parsePlaygroundSearch,
  sanitizeHexColor,
  savePlaygroundState,
  surfacePresets,
  widthPresets,
  type CanvasConfig,
  type FontWeightValue,
  type TextAlignment,
} from "@/lib/playground"
import { animationPath } from "@/lib/site"
import { cn } from "@/lib/utils"

const playbackLabels: Record<PlaybackStatus, string> = {
  ready: "Ready",
  playing: "Playing",
  paused: "Paused",
  suspended: "Paused while off-screen",
  finished: "Finished",
  reduced: "Reduced motion",
  static: "Static text",
}

const alignmentOptions: { value: TextAlignment; label: string; Icon: typeof AlignLeft }[] = [
  { value: "left", label: "Align left", Icon: AlignLeft },
  { value: "center", label: "Align center", Icon: AlignCenter },
  { value: "right", label: "Align right", Icon: AlignRight },
]

function ColorField({
  id,
  label,
  value,
  onChange,
}: {
  id: string
  label: string
  value: string
  onChange: (next: string) => void
}) {
  const [draft, setDraft] = useState(value)
  const [focused, setFocused] = useState(false)
  const displayed = focused ? draft : value

  return (
    <div className="grid min-w-0 gap-1">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={`${label} picker`}
          value={value}
          onChange={(event) => {
            const next = sanitizeHexColor(event.target.value, value)
            setDraft(next)
            onChange(next)
          }}
          className="h-11 w-11 shrink-0 cursor-pointer rounded-field border border-input bg-background p-1"
        />
        <Input
          id={id}
          value={displayed}
          aria-invalid={focused && sanitizeHexColor(draft, "") === ""}
          onFocus={() => {
            setDraft(value)
            setFocused(true)
          }}
          onBlur={() => {
            const valid = sanitizeHexColor(draft, "")
            if (valid) onChange(valid)
            setFocused(false)
          }}
          onChange={(event) => {
            const raw = event.target.value
            setDraft(raw)
            const valid = sanitizeHexColor(raw, "")
            if (valid) onChange(valid)
          }}
          className="font-mono text-[13px] tabular-nums"
        />
      </div>
    </div>
  )
}

const defaultEffect =
  animationRegistry.find((entry) => entry.id === DEFAULT_PLAYGROUND_EFFECT_ID) ??
  animationRegistry[0]!

function subscribeToPopState(callback: () => void) {
  window.addEventListener("popstate", callback)
  return () => window.removeEventListener("popstate", callback)
}

function resolveInitialState(search: string | null) {
  if (search === null) {
    return {
      state: {
        animationId: defaultEffect.id,
        text: defaultEffect.previewText,
        config: { ...defaultEffect.defaults },
        canvas: { ...defaultCanvas },
      },
      warning: "",
    }
  }
  const parsed = parsePlaygroundSearch(search)
  if (parsed.hasParams) {
    return { state: parsed.state, warning: parsed.warning ?? "" }
  }
  const saved = loadPlaygroundState()
  if (saved) return { state: saved, warning: "" }
  return { state: parsed.state, warning: "" }
}

export function PlaygroundWorkspace() {
  const search = useSyncExternalStore(
    subscribeToPopState,
    () => window.location.search,
    () => null,
  )

  return (
    <PlaygroundSession
      key={search === null ? "ssr" : `client:${search}`}
      search={search}
      persist={search !== null}
    />
  )
}

function PlaygroundSession({ search, persist }: { search: string | null; persist: boolean }) {
  const [initial] = useState(() => resolveInitialState(search))
  const [animationId, setAnimationId] = useState(initial.state.animationId)
  const [text, setText] = useState(initial.state.text)
  const [config, setConfig] = useState<AnimationConfig>(() => ({ ...initial.state.config }))
  const [canvas, setCanvas] = useState<CanvasConfig>(() => ({ ...initial.state.canvas }))
  const [status, setStatus] = useState<PlaybackStatus>("ready")
  const [fullscreenStatus, setFullscreenStatus] = useState<PlaybackStatus>("ready")
  const [fullscreen, setFullscreen] = useState(false)
  const [activePreset, setActivePreset] = useState<string | null>(null)
  const [settingsTab, setSettingsTab] = useState<"animation" | "canvas">("animation")
  const [notice, setNotice] = useState(initial.warning)
  const [shareStatus, setShareStatus] = useState("")

  const player = useRef<PlaybackControls>(null)
  const fullscreenPlayer = useRef<PlaybackControls>(null)
  const pendingReplay = useRef(false)
  const shareTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const effect = useMemo(
    () => animationRegistry.find((entry) => entry.id === animationId) ?? defaultEffect,
    [animationId],
  )
  const activeUnit = getActiveUnit(effect, config)
  const supportedUnits = getSupportedUnits(effect.id, effect.unit)
  const effectiveProperties = useMemo(
    () => getEffectiveProperties(effect, activeUnit),
    [effect, activeUnit],
  )
  const presets = useMemo(() => getPresetsForEffect(effect.id), [effect.id])
  const contrast = useMemo(
    () => getContrastRatio(canvas.color, canvas.background),
    [canvas.color, canvas.background],
  )
  const normalizedConfig = useMemo(() => normalizeEffectConfig(effect, config), [effect, config])

  useEffect(() => {
    return () => {
      if (shareTimer.current) clearTimeout(shareTimer.current)
    }
  }, [])

  useEffect(() => {
    if (!persist) return
    savePlaygroundState({ animationId, text, config: normalizedConfig, canvas })
  }, [persist, animationId, text, normalizedConfig, canvas])

  useEffect(() => {
    if (!pendingReplay.current) return
    pendingReplay.current = false
    if (status === "reduced") return
    const handle = requestAnimationFrame(() => {
      if (normalizedConfig.trigger === "interaction") player.current?.activate()
      else player.current?.replay()
    })
    return () => cancelAnimationFrame(handle)
  }, [animationId, normalizedConfig, status])

  const handleStatus = useCallback((next: PlaybackStatus) => setStatus(next), [])
  const handleFullscreenStatus = useCallback(
    (next: PlaybackStatus) => setFullscreenStatus(next),
    [],
  )

  function selectAnimation(nextId: string) {
    const next = animationRegistry.find((entry) => entry.id === nextId)
    if (!next || next.id === animationId) return
    setAnimationId(next.id)
    setText(next.previewText)
    setConfig({ ...next.defaults })
    setActivePreset(null)
    setNotice("")
    setShareStatus("")
    pendingReplay.current = true
  }

  function applyPreset(presetId: string) {
    const preset = presets.find((entry) => entry.id === presetId)
    if (!preset) return
    setConfig(normalizeEffectConfig(effect, { ...effect.defaults, ...preset.config }))
    setActivePreset(preset.id)
    setNotice("")
    pendingReplay.current = true
  }

  function handleUnitChange(unit: TextUnit) {
    setActivePreset(null)
    setConfig((previous) => normalizeEffectConfig(effect, { ...previous, unit }))
    pendingReplay.current = true
  }

  function handleDiscreteChange(key: AnimationProperty) {
    setActivePreset(null)
    if (key === "easing" || key === "direction" || key === "phase" || key === "loop") {
      pendingReplay.current = true
    }
  }

  function updateCanvas<Key extends keyof CanvasConfig>(key: Key, value: CanvasConfig[Key]) {
    setCanvas((previous) => normalizeCanvas({ ...previous, [key]: value }))
  }

  function resetDefaults() {
    setText(effect.previewText)
    setConfig({ ...effect.defaults })
    setCanvas({ ...defaultCanvas })
    setActivePreset(null)
    setNotice("")
    setShareStatus("")
    clearPlaygroundState()
    player.current?.reset()
    window.history.replaceState(null, "", "/playground/")
  }

  async function shareUrl() {
    const path = buildPlaygroundUrl(effect, text, normalizedConfig, canvas)
    const fullUrl = `${window.location.origin}${path}`
    window.history.replaceState(null, "", path)
    if (shareTimer.current) clearTimeout(shareTimer.current)
    try {
      await navigator.clipboard.writeText(fullUrl)
      setShareStatus("Link copied.")
    } catch {
      setShareStatus("URL updated. Copy it from the address bar.")
    }
    shareTimer.current = setTimeout(() => setShareStatus(""), 3200)
  }

  function openFullscreen() {
    player.current?.pause()
    setFullscreen(true)
  }

  function closeFullscreen(open: boolean) {
    setFullscreen(open)
    if (!open) fullscreenPlayer.current?.reset()
  }

  const stageStyle = useMemo(
    () => ({
      fontSize: `${canvas.fontSize}px`,
      fontWeight: canvas.fontWeight,
      textAlign: canvas.align,
      color: canvas.color,
      backgroundColor: canvas.background,
      minHeight: `${canvas.height}px`,
      maxWidth: canvas.width > 0 ? `${canvas.width}px` : undefined,
    }),
    [canvas],
  )

  const reduced = status === "reduced"
  const playing = status === "playing" || status === "suspended"
  const fsReduced = fullscreenStatus === "reduced"
  const fsPlaying = fullscreenStatus === "playing" || fullscreenStatus === "suspended"
  const isCustomWidth = canvas.width > 0
  const { Component } = effect
  const contrastLabel = contrast >= 7 ? "AAA" : contrast >= 4.5 ? "AA" : "Low contrast"
  const activeUnitLabel = unitLabels[activeUnit]
  const hasMultipleUnits = supportedUnits.length > 1
  const hasEasing = effect.properties.includes("easing")
  const hasText = text.length > 0 ? text : effect.previewText

  return (
    <div className="grid min-w-0 gap-5 sm:gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1>Playground</h1>
          <p className="mt-1 text-secondary">
            Customize text animations, preview live settings, and copy ready code.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={shareUrl} data-cue="pop">
            <Link2 aria-hidden="true" />
            Copy link
          </Button>
          <Button variant="ghost" onClick={resetDefaults}>
            <Undo2 aria-hidden="true" />
            Reset defaults
          </Button>
        </div>
      </div>

      {(notice || shareStatus) && (
        <p
          role="status"
          className="rounded-field border border-border bg-muted px-3 py-2 text-secondary"
        >
          {shareStatus || notice}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-y border-border py-3">
        <AnimationPicker selected={effect} onSelect={selectAnimation} />
        <div className="flex flex-wrap items-center gap-2">
          {presets.length > 0 && (
            <div
              role="group"
              aria-label="Configuration presets"
              className="flex flex-wrap items-center gap-1.5"
            >
              <span className="specimen-label mr-1 text-muted-foreground">Presets</span>
              {presets.map((preset) => (
                <Toggle
                  key={preset.id}
                  pressed={activePreset === preset.id}
                  onPressedChange={() => applyPreset(preset.id)}
                  className="min-h-9 px-3 text-[14px]"
                >
                  {preset.label}
                </Toggle>
              ))}
            </div>
          )}
          <Link
            href={animationPath(effect.id)}
            className="inline-flex min-h-9 items-center gap-1.5 px-2 text-secondary hover:text-foreground hover:underline"
          >
            Details <ExternalLink size={14} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="grid min-w-0 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section aria-label="Preview workspace" className="grid min-w-0 gap-4">
          <div className="min-w-0 overflow-hidden rounded-panel border border-border bg-background">
            <div
              className="flex min-w-0 items-center justify-center overflow-x-clip bg-[repeating-linear-gradient(45deg,var(--muted),var(--muted)_8px,var(--background)_8px,var(--background)_16px)] p-4 sm:p-6"
              style={canvas.width === 0 ? { background: canvas.background, padding: 0 } : undefined}
            >
              <div
                data-testid="playground-canvas"
                style={stageStyle}
                className={cn(
                  "grid w-full min-w-0 place-items-center overflow-clip px-6 py-10 leading-[1.2] tracking-tight whitespace-pre-wrap wrap-anywhere transition-[background-color,color] duration-150 sm:px-10",
                  canvas.width > 0 && "rounded-field border border-border",
                )}
              >
                <Component
                  ref={player}
                  text={hasText}
                  config={normalizedConfig}
                  suspendWhenHidden
                  onStatus={handleStatus}
                  className="w-full"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-background px-3 py-2.5 sm:px-4">
              <div className="flex w-full min-w-0 items-center justify-between gap-2 sm:w-auto">
                <div className="flex min-w-0 items-center gap-2">
                  <span role="status" data-playback={status} className="text-secondary">
                    {playbackLabels[status]}
                  </span>
                  <span className="hidden text-muted-foreground sm:inline">
                    · {activeUnitLabel}
                  </span>
                </div>
                <IconButton
                  aria-label="Open fullscreen preview"
                  title="Fullscreen preview"
                  onClick={openFullscreen}
                  className="sm:hidden"
                >
                  <Maximize2 aria-hidden="true" />
                </IconButton>
              </div>
              <div
                role="group"
                aria-label="Playback controls"
                className="flex w-full flex-wrap items-center gap-1.5 sm:w-auto"
              >
                {playing ? (
                  <Button
                    variant="outline"
                    disabled={reduced}
                    onClick={() => player.current?.pause()}
                    className="px-3 sm:px-4"
                  >
                    <Pause aria-hidden="true" />
                    Pause
                  </Button>
                ) : status === "paused" ? (
                  <Button
                    variant="default"
                    disabled={reduced}
                    onClick={() => player.current?.resume()}
                    className="px-3 sm:px-4"
                  >
                    <Play aria-hidden="true" />
                    Resume
                  </Button>
                ) : (
                  <Button
                    variant="default"
                    disabled={reduced}
                    onClick={() => player.current?.play()}
                    data-cue="pop"
                    className="px-3 sm:px-4"
                  >
                    <Play aria-hidden="true" />
                    Play
                  </Button>
                )}
                <Button
                  variant="outline"
                  disabled={reduced}
                  onClick={() => player.current?.replay()}
                  data-cue="pop"
                  className="px-3 sm:px-4"
                >
                  <RotateCw aria-hidden="true" />
                  Replay
                </Button>
                {normalizedConfig.trigger === "interaction" && (
                  <Button
                    variant="outline"
                    disabled={reduced}
                    onClick={() => player.current?.activate()}
                    className="px-3 sm:px-4"
                  >
                    Activate
                  </Button>
                )}
                <Button
                  variant="ghost"
                  onClick={() => player.current?.reset()}
                  className="px-3 sm:px-4"
                >
                  <RotateCcw aria-hidden="true" />
                  Reset
                </Button>
                <IconButton
                  aria-label="Open fullscreen preview"
                  title="Fullscreen preview"
                  onClick={openFullscreen}
                  className="hidden sm:inline-flex"
                >
                  <Maximize2 aria-hidden="true" />
                </IconButton>
              </div>
            </div>
          </div>

          <div className="grid min-w-0 gap-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Label htmlFor="playground-text">Preview text</Label>
              <span className="specimen-label text-muted-foreground">{effect.description}</span>
            </div>
            <textarea
              id="playground-text"
              name="playground-text"
              rows={3}
              value={text}
              placeholder={effect.previewText}
              onChange={(event) => setText(event.target.value)}
              className={`${fieldClass} resize-y py-2.5`}
            />
          </div>
        </section>

        <aside aria-label="Settings panel" className="grid min-w-0 content-start gap-4">
          <Tabs
            value={settingsTab}
            onValueChange={(value) => setSettingsTab(value as "animation" | "canvas")}
            className="grid min-w-0 gap-4"
          >
            <TabsList aria-label="Settings category" className="grid w-full grid-cols-2">
              <TabsTrigger value="animation">Animation</TabsTrigger>
              <TabsTrigger value="canvas">Canvas</TabsTrigger>
            </TabsList>

            <TabsContent value="animation" className="grid gap-3">
              <AnimationSettings
                id="playground"
                legend={`${effect.name} settings`}
                properties={effectiveProperties}
                config={normalizedConfig}
                setConfig={(updater) => {
                  setConfig((previous) => {
                    const next = typeof updater === "function" ? updater(previous) : updater
                    return normalizeEffectConfig(effect, next)
                  })
                }}
                supportedUnits={hasMultipleUnits ? supportedUnits : undefined}
                activeUnit={activeUnit}
                onUnitChange={handleUnitChange}
                onDiscreteChange={handleDiscreteChange}
                className="grid-cols-1 gap-3"
              />
              {!hasEasing && (
                <p className="specimen-label px-1 text-muted-foreground">
                  {effect.id === "elastic-reveal"
                    ? "Easing uses a sampled Motion spring for this effect."
                    : "Easing is fixed by this animation driver."}
                </p>
              )}
              {!hasMultipleUnits && (
                <p className="specimen-label px-1 text-muted-foreground">
                  Segmentation is fixed to {activeUnitLabel.toLowerCase()} for this effect.
                </p>
              )}
            </TabsContent>

            <TabsContent value="canvas" className="grid gap-3">
              <ControlGroup legend="Preview canvas" className="grid-cols-1">
                <div className="grid gap-2">
                  <span className="font-semibold">Surfaces</span>
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Surface presets">
                    {surfacePresets.map((surface) => {
                      const active =
                        canvas.color === surface.color && canvas.background === surface.background
                      return (
                        <button
                          key={surface.label}
                          type="button"
                          aria-pressed={active}
                          onClick={() =>
                            setCanvas((previous) =>
                              normalizeCanvas({
                                ...previous,
                                color: surface.color,
                                background: surface.background,
                              }),
                            )
                          }
                          className={cn(
                            "control-motion inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border px-2.5 text-[14px]",
                            active
                              ? "border-primary bg-muted font-semibold text-foreground"
                              : "border-border text-secondary hover:bg-muted",
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className="size-3 rounded-full border border-input"
                            style={{ backgroundColor: surface.background }}
                          />
                          {surface.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="grid gap-3">
                  <ColorField
                    id="canvas-color"
                    label="Text color"
                    value={canvas.color}
                    onChange={(next) => updateCanvas("color", next)}
                  />
                  <ColorField
                    id="canvas-background"
                    label="Background color"
                    value={canvas.background}
                    onChange={(next) => updateCanvas("background", next)}
                  />
                  <p className="specimen-label text-secondary tabular-nums">
                    Contrast: {contrast}:1 · {contrastLabel}
                  </p>
                </div>

                <div className="grid gap-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span id="canvas-font-size" className="font-semibold">
                      Font size
                    </span>
                    <span className="specimen-label text-secondary tabular-nums" aria-hidden="true">
                      {canvas.fontSize} px
                    </span>
                  </div>
                  <Slider
                    aria-labelledby="canvas-font-size"
                    value={[canvas.fontSize]}
                    valueText={(value) => `${value} pixels`}
                    {...canvasLimits.fontSize}
                    onValueChange={([value]) => {
                      if (value !== undefined) updateCanvas("fontSize", value)
                    }}
                  />
                </div>

                <div className="grid gap-1">
                  <Label htmlFor="canvas-font-weight">Font weight</Label>
                  <Select
                    value={String(canvas.fontWeight)}
                    onValueChange={(value) =>
                      updateCanvas("fontWeight", Number(value) as FontWeightValue)
                    }
                  >
                    <SelectTrigger id="canvas-font-weight">
                      <SelectValue placeholder={String(canvas.fontWeight)} />
                    </SelectTrigger>
                    <SelectContent>
                      {fontWeightOptions.map((weight) => (
                        <SelectItem key={weight} value={String(weight)}>
                          {weight}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <span className="font-semibold">Text alignment</span>
                  <div
                    role="group"
                    aria-label="Text alignment"
                    className="grid grid-cols-3 gap-1.5"
                  >
                    {alignmentOptions.map(({ value, label, Icon }) => (
                      <Toggle
                        key={value}
                        pressed={canvas.align === value}
                        aria-label={label}
                        onPressedChange={() => updateCanvas("align", value)}
                        className="justify-center px-2"
                      >
                        <Icon aria-hidden="true" />
                      </Toggle>
                    ))}
                  </div>
                </div>

                <div className="grid gap-2">
                  <div className="flex items-baseline justify-between gap-2">
                    <span id="canvas-width" className="font-semibold">
                      Preview width
                    </span>
                    <span className="specimen-label text-secondary tabular-nums" aria-hidden="true">
                      {isCustomWidth ? `${canvas.width} px` : "Full"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Width presets">
                    {widthPresets.map((preset) => (
                      <Toggle
                        key={preset.label}
                        pressed={canvas.width === preset.value}
                        onPressedChange={() => updateCanvas("width", preset.value)}
                        className="min-h-9 px-3 text-[14px]"
                      >
                        {preset.label}
                      </Toggle>
                    ))}
                  </div>
                  {isCustomWidth && (
                    <Slider
                      aria-labelledby="canvas-width"
                      value={[canvas.width]}
                      valueText={(value) => `${value} pixels`}
                      {...canvasLimits.width}
                      onValueChange={([value]) => {
                        if (value !== undefined) updateCanvas("width", value)
                      }}
                    />
                  )}
                </div>

                <div className="grid gap-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span id="canvas-height" className="font-semibold">
                      Preview height
                    </span>
                    <span className="specimen-label text-secondary tabular-nums" aria-hidden="true">
                      {canvas.height} px
                    </span>
                  </div>
                  <Slider
                    aria-labelledby="canvas-height"
                    value={[canvas.height]}
                    valueText={(value) => `${value} pixels`}
                    {...canvasLimits.height}
                    onValueChange={([value]) => {
                      if (value !== undefined) updateCanvas("height", value)
                    }}
                  />
                </div>
              </ControlGroup>
            </TabsContent>
          </Tabs>
        </aside>
      </div>

      <Integration effect={effect} text={text} config={normalizedConfig} canvas={canvas} />

      <Dialog open={fullscreen} onOpenChange={closeFullscreen}>
        <DialogContent
          className="flex h-[calc(100dvh-1.5rem)] w-[calc(100dvw-1.5rem)] max-w-none flex-col overflow-hidden p-0"
          aria-describedby="fullscreen-preview-desc"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-3 pr-16 pl-4 sm:pl-6">
            <div>
              <DialogTitle className="font-semibold">{effect.name}</DialogTitle>
              <DialogDescription id="fullscreen-preview-desc" className="text-secondary">
                {playbackLabels[fullscreenStatus]}
              </DialogDescription>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {fsPlaying ? (
                <Button
                  variant="outline"
                  disabled={fsReduced}
                  onClick={() => fullscreenPlayer.current?.pause()}
                >
                  <Pause aria-hidden="true" />
                  Pause
                </Button>
              ) : fullscreenStatus === "paused" ? (
                <Button
                  variant="default"
                  disabled={fsReduced}
                  onClick={() => fullscreenPlayer.current?.resume()}
                >
                  <Play aria-hidden="true" />
                  Resume
                </Button>
              ) : (
                <Button
                  variant="default"
                  disabled={fsReduced}
                  onClick={() => fullscreenPlayer.current?.play()}
                >
                  <Play aria-hidden="true" />
                  Play
                </Button>
              )}
              <Button
                variant="outline"
                disabled={fsReduced}
                onClick={() => fullscreenPlayer.current?.replay()}
              >
                <RotateCw aria-hidden="true" />
                Replay
              </Button>
              <Button variant="ghost" onClick={() => fullscreenPlayer.current?.reset()}>
                <RotateCcw aria-hidden="true" />
                Reset
              </Button>
            </div>
          </div>
          <div
            className="grid min-h-0 flex-1 place-items-center overflow-auto p-6 sm:p-12"
            style={{ backgroundColor: canvas.background, color: canvas.color }}
          >
            <div
              className="w-full leading-[1.2] tracking-tight whitespace-pre-wrap wrap-anywhere"
              style={{
                fontSize: `${canvas.fontSize}px`,
                fontWeight: canvas.fontWeight,
                textAlign: canvas.align,
                maxWidth: canvas.width > 0 ? `${canvas.width}px` : "100%",
              }}
            >
              <Component
                ref={fullscreenPlayer}
                text={hasText}
                config={normalizedConfig}
                onStatus={handleFullscreenStatus}
                className="w-full"
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
