"use client"

import { useCallback, useRef, useState } from "react"
import { ChevronDown, Pause, Play, RotateCcw, RotateCw } from "lucide-react"
import { ResponsiveGrid } from "@/components/layout"
import { Button, IconButton } from "@/components/ui/button"
import { fieldClass, Label } from "@/components/ui/fields"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  Toggle,
} from "@/components/ui/selection"
import { AnimationPreview, Badge, ControlGroup } from "@/components/ui/specimens"
import { numberLimits, type AnimationConfig } from "@/lib/animation/config"
import type { PlaybackControls, PlaybackStatus } from "@/lib/animation/playback"
import { animationRegistry, type RegisteredAnimation } from "@/lib/animation/registry"

const statuses: Record<PlaybackStatus, string> = {
  ready: "Ready",
  playing: "Playing",
  paused: "Paused",
  suspended: "Paused while hidden",
  finished: "Finished",
  reduced: "Reduced motion · static",
  static: "Static text",
}

const units = {
  text: "Whole text",
  line: "Lines",
  word: "Words",
  character: "Graphemes",
}

const labels = {
  duration: "Duration",
  delay: "Delay",
  stagger: "Stagger",
  easing: "Easing",
  speed: "Speed",
  direction: "Direction",
  repeat: "Repeat",
  loop: "Loop",
  trigger: "Trigger",
  intensity: "Intensity",
  phase: "Phase",
}

const choices = {
  easing: { "ease-out": "Ease out", "ease-in-out": "Ease in and out", linear: "Linear" },
  direction: { forward: "Forward", reverse: "Reverse" },
  trigger: { manual: "Manual", visible: "On view", interaction: "On activation" },
  phase: { entrance: "Entrance", exit: "Exit" },
}

function numericProperty(key: keyof AnimationConfig): key is keyof typeof numberLimits {
  return Object.hasOwn(numberLimits, key)
}

function formatValue(key: keyof typeof numberLimits, value: number) {
  if (key === "speed") return `${value}×`
  if (key === "intensity") return `${Math.round(value * 100)}%`
  if (key === "repeat") return String(value)
  return `${value} ms`
}

function Specimen({
  definition,
  forceReducedMotion,
  registerPlayer,
}: {
  definition: RegisteredAnimation
  forceReducedMotion: boolean
  registerPlayer: (id: string, player: PlaybackControls | null) => void
}) {
  const { id, name, previewText, defaults, Component } = definition
  const player = useRef<PlaybackControls>(null)
  const [text, setText] = useState(previewText)
  const [config, setConfig] = useState<AnimationConfig>(defaults)
  const [status, setStatus] = useState<PlaybackStatus>("ready")
  const playing = status === "playing" || status === "suspended"

  function edit<Key extends keyof AnimationConfig>(key: Key, value: AnimationConfig[Key]) {
    setConfig((previous) => ({ ...previous, [key]: value }))
  }

  return (
    <article
      aria-labelledby={`${id}-title`}
      className="grid content-start gap-4 rounded-panel border border-border p-4 sm:p-5"
    >
      <div className="grid gap-1">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <h2 id={`${id}-title`}>{name}</h2>
          <Badge>{units[definition.unit]}</Badge>
        </div>
        <p className="text-secondary">{definition.description}</p>
      </div>

      <AnimationPreview className="min-h-48 overflow-clip px-4 sm:px-6">
        <Component
          ref={(next) => {
            player.current = next
            registerPlayer(id, next)
          }}
          text={text}
          config={config}
          forceReducedMotion={forceReducedMotion}
          onStatus={setStatus}
          className="w-full text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.32] font-semibold"
        />
      </AnimationPreview>

      <div
        role="group"
        aria-label={`${name} playback`}
        className="flex flex-wrap items-center gap-2"
      >
        <Button
          disabled={status === "reduced"}
          aria-disabled={playing}
          className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
          onClick={() => {
            if (!playing) player.current?.play()
          }}
        >
          <Play aria-hidden="true" />
          {status === "paused" ? "Resume" : "Play"}
        </Button>
        <IconButton
          aria-label="Pause"
          title="Pause"
          aria-disabled={!playing}
          className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
          onClick={() => {
            if (playing) player.current?.pause()
          }}
        >
          <Pause aria-hidden="true" />
        </IconButton>
        <IconButton
          aria-label="Replay"
          title="Replay"
          disabled={status === "reduced"}
          onClick={() => player.current?.replay()}
        >
          <RotateCw aria-hidden="true" />
        </IconButton>
        <IconButton
          aria-label="Reset text and settings"
          title="Reset text and settings"
          onClick={() => {
            player.current?.reset()
            setText(previewText)
            setConfig(defaults)
          }}
        >
          <RotateCcw aria-hidden="true" />
        </IconButton>
        {config.trigger === "interaction" && (
          <Button
            variant="ghost"
            disabled={status === "reduced"}
            onClick={() => player.current?.activate()}
          >
            Activate preview
          </Button>
        )}
        <p role="status" className="specimen-label w-full text-secondary" data-playback={status}>
          {statuses[status]}
        </p>
      </div>

      <details className="group border-t border-border">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-sm font-semibold [&::-webkit-details-marker]:hidden">
          Text and settings
          <ChevronDown className="size-4 group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="grid gap-4 pt-2">
          <div className="grid gap-2">
            <Label htmlFor={`${id}-text`}>Preview text</Label>
            <textarea
              id={`${id}-text`}
              rows={2}
              value={text}
              className={`${fieldClass} resize-y py-2`}
              onChange={(event) => setText(event.target.value)}
            />
          </div>
          <ControlGroup legend="Animation settings" className="grid-cols-1 min-[440px]:grid-cols-2">
            {definition.properties.map((key) => {
              const controlId = `${id}-${key}`
              if (key === "loop") {
                return (
                  <Toggle
                    key={key}
                    pressed={config.loop}
                    onPressedChange={(value) => edit(key, value)}
                    className="self-end justify-self-start"
                  >
                    Loop
                  </Toggle>
                )
              }
              if (numericProperty(key)) {
                const value = formatValue(key, config[key])
                return (
                  <div className="grid min-w-0 gap-1" key={key}>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <span id={controlId} className="font-semibold">
                        {labels[key]}
                      </span>
                      <span className="specimen-label text-secondary" aria-hidden="true">
                        {value}
                      </span>
                    </div>
                    <Slider
                      aria-labelledby={controlId}
                      value={[config[key]]}
                      valueText={(value) => formatValue(key, value)}
                      disabled={key === "repeat" && config.loop}
                      {...numberLimits[key]}
                      onValueChange={([value]) => {
                        if (value !== undefined) edit(key, value)
                      }}
                    />
                  </div>
                )
              }
              const options: Record<string, string> = choices[key]
              return (
                <div className="grid min-w-0 gap-1" key={key}>
                  <Label htmlFor={controlId}>{labels[key]}</Label>
                  <Select
                    value={config[key]}
                    onValueChange={(value) => edit(key, value as AnimationConfig[typeof key])}
                  >
                    <SelectTrigger id={controlId}>
                      <SelectValue placeholder={options[config[key]]} />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(options).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )
            })}
          </ControlGroup>
        </div>
      </details>
    </article>
  )
}

export function EngineSpecimens() {
  const players = useRef(new Map<string, PlaybackControls>())
  const registerPlayer = useCallback((id: string, player: PlaybackControls | null) => {
    if (player) players.current.set(id, player)
    else players.current.delete(id)
  }, [])
  const [forceReducedMotion, setForceReducedMotion] = useState(false)

  return (
    <div className="grid gap-4">
      <div
        role="group"
        aria-label="All previews"
        className="flex flex-wrap items-center gap-2 border-t border-border pt-4"
      >
        <Button
          disabled={forceReducedMotion}
          onClick={() => players.current.forEach((player) => player.play())}
        >
          <Play aria-hidden="true" />
          Play all
        </Button>
        <Button
          variant="outline"
          disabled={forceReducedMotion}
          onClick={() => players.current.forEach((player) => player.pause())}
        >
          <Pause aria-hidden="true" />
          Pause all
        </Button>
        <Toggle pressed={forceReducedMotion} onPressedChange={setForceReducedMotion}>
          Simulate reduced motion
        </Toggle>
      </div>
      <ResponsiveGrid>
        {animationRegistry.map((definition) => (
          <Specimen
            key={definition.id}
            definition={definition}
            forceReducedMotion={forceReducedMotion}
            registerPlayer={registerPlayer}
          />
        ))}
      </ResponsiveGrid>
    </div>
  )
}
