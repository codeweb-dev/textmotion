"use client"

import { useRef, useState } from "react"
import { ChevronDown, Pause, Play, RotateCw } from "lucide-react"
import { AnimationSettings } from "@/components/animation-settings"
import { Button, IconButton } from "@/components/ui/button"
import { fieldClass, Label, SearchField } from "@/components/ui/fields"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Toggle,
} from "@/components/ui/selection"
import { AnimationPreview, CodeBlock } from "@/components/ui/specimens"
import type { PlaybackControls, PlaybackStatus } from "@/lib/animation/playback"
import { animationRegistry, type RegisteredAnimation } from "@/lib/animation/registry"

const categories = ["All", ...new Set(animationRegistry.map(({ category }) => category))]

const statuses: Record<PlaybackStatus, string> = {
  ready: "Ready",
  playing: "Playing",
  paused: "Paused",
  suspended: "Paused while hidden",
  finished: "Finished",
  reduced: "Reduced motion · static",
  static: "Static text",
}

type Source = { path: string; code: string }
const summaryClass =
  "flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-sm font-semibold [&::-webkit-details-marker]:hidden"

function ReviewCard({
  definition,
  text,
  sources,
}: {
  definition: RegisteredAnimation
  text: string
  sources: Source[]
}) {
  const { id, name, previewText, Component, category, defaults, properties } = definition
  const [status, setStatus] = useState<PlaybackStatus>("ready")
  const [config, setConfig] = useState(defaults)
  const [showSettings, setShowSettings] = useState(false)
  const [showSource, setShowSource] = useState(false)
  const player = useRef<PlaybackControls>(null)
  const playing = status === "playing" || status === "suspended"
  const reduced = status === "reduced"

  return (
    <article
      aria-labelledby={`${id}-title`}
      className="grid min-w-0 content-start gap-4 rounded-panel border border-border p-4 sm:p-5"
    >
      <div className="grid min-w-0 gap-1">
        <p className="specimen-label text-secondary">{category} · Awaiting owner review</p>
        <h2 id={`${id}-title`}>{name}</h2>
        <p className="text-secondary md:min-h-12">{definition.description}</p>
      </div>
      <AnimationPreview className="min-h-40 overflow-clip px-4 py-8">
        <Component
          ref={player}
          text={text || previewText}
          config={config}
          suspendWhenHidden
          onStatus={setStatus}
          className="w-full text-[clamp(1.5rem,3vw,2rem)] leading-[1.3] font-semibold"
        />
      </AnimationPreview>
      <div
        role="group"
        aria-label={`${name} playback`}
        className="flex flex-wrap items-center gap-2"
      >
        <Button variant="outline" disabled={reduced} onClick={() => player.current?.replay()}>
          <RotateCw aria-hidden="true" />
          Replay
        </Button>
        <IconButton
          aria-label={playing ? "Pause" : "Resume"}
          title={playing ? "Pause" : "Resume"}
          aria-disabled={!playing && status !== "paused"}
          className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
          onClick={() => {
            if (playing) player.current?.pause()
            else if (status === "paused") player.current?.resume()
          }}
        >
          {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </IconButton>
        {config.trigger === "interaction" && (
          <Button variant="ghost" disabled={reduced} onClick={() => player.current?.activate()}>
            Activate preview
          </Button>
        )}
        <p className="specimen-label text-secondary" data-playback={status}>
          {statuses[status]}
        </p>
      </div>
      <div className="border-t border-border">
        <details className="group" onToggle={(event) => setShowSettings(event.currentTarget.open)}>
          <summary className={summaryClass}>
            Settings
            <ChevronDown aria-hidden="true" className="size-4 group-open:rotate-180" />
          </summary>
          {showSettings && (
            <div className="grid gap-2 pt-1 pb-3">
              <AnimationSettings
                id={id}
                properties={properties}
                config={config}
                setConfig={setConfig}
              />
              <Button
                variant="ghost"
                className="justify-self-start"
                onClick={() => {
                  player.current?.reset()
                  setConfig(defaults)
                }}
              >
                Reset settings
              </Button>
            </div>
          )}
        </details>
        <details
          className="group border-t border-border"
          onToggle={(event) => setShowSource(event.currentTarget.open)}
        >
          <summary className={summaryClass}>
            Source code
            <ChevronDown aria-hidden="true" className="size-4 group-open:rotate-180" />
          </summary>
          {showSource && (
            <div className="grid min-w-0 gap-3 pt-1 pb-3">
              {sources.map(({ path, code }) => (
                <CodeBlock key={path} label={path.split("/").at(-1)!} code={code} />
              ))}
            </div>
          )}
        </details>
      </div>
    </article>
  )
}

export function Gallery({ sources }: { sources: Record<string, Source[]> }) {
  const [text, setText] = useState("")
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("All")
  const search = query.trim().toLowerCase()
  const visible = animationRegistry.filter(
    (effect) =>
      (category === "All" || effect.category === category) &&
      `${effect.name} ${effect.category} ${effect.description}`.toLowerCase().includes(search),
  )

  return (
    <section aria-label="Collection" className="grid gap-5">
      <div className="grid gap-4 rounded-panel border border-border p-4 sm:p-5">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="grid content-start gap-2">
            <Label htmlFor="animation-search">Search animations</Label>
            <SearchField
              id="animation-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name or technique"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="shared-preview-text">Shared preview text</Label>
            <textarea
              id="shared-preview-text"
              rows={2}
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Leave blank to use each example"
              className={`${fieldClass} resize-y py-2`}
            />
          </div>
        </div>
        <div className="grid gap-2 sm:hidden">
          <Label htmlFor="animation-category">Category</Label>
          <Select value={category} onValueChange={setCategory}>
            <SelectTrigger id="animation-category">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {categories.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div
          role="group"
          aria-label="Animation category"
          className="hidden flex-wrap gap-2 sm:flex"
        >
          {categories.map((option) => (
            <Toggle
              key={option}
              pressed={category === option}
              onPressedChange={() => setCategory(option)}
            >
              {option}
            </Toggle>
          ))}
        </div>
      </div>
      <p role="status" className="specimen-label text-secondary">
        {visible.length} {visible.length === 1 ? "animation" : "animations"}
      </p>
      {visible.length ? (
        <div className="grid min-w-0 items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((definition) => (
            <ReviewCard
              key={definition.id}
              definition={definition}
              text={text}
              sources={sources[definition.id]!}
            />
          ))}
        </div>
      ) : (
        <p className="text-secondary">No animations match. Try another search or category.</p>
      )}
    </section>
  )
}
