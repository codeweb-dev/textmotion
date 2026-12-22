"use client"

import { useMemo, useRef, useState } from "react"
import { RotateCw } from "lucide-react"
import Link from "next/link"
import { Button, IconButton } from "@/components/ui/button"
import { AnimationPreview } from "@/components/ui/specimens"
import type { AnimationConfig } from "@/lib/animation/config"
import type { PlaybackControls, PlaybackStatus } from "@/lib/animation/playback"
import type { RegisteredAnimation } from "@/lib/animation/registry"
import { animationPath } from "@/lib/site"
import { cn } from "@/lib/utils"

const playbackLabel: Record<PlaybackStatus, string> = {
  ready: "Ready",
  playing: "Playing",
  paused: "Paused",
  suspended: "Paused while off-screen",
  finished: "Finished",
  reduced: "Reduced motion",
  static: "Static text",
}

export function Preview({
  effect,
  text = effect.previewText,
  settings = effect.defaults,
  autoPlay = false,
  card = false,
}: {
  effect: RegisteredAnimation
  text?: string
  settings?: AnimationConfig
  autoPlay?: boolean
  card?: boolean
}) {
  const { Component, id, name, category } = effect
  const player = useRef<PlaybackControls>(null)
  const [status, setStatus] = useState<PlaybackStatus>("ready")
  const config = useMemo<AnimationConfig>(
    () => ({ ...settings, trigger: autoPlay ? "visible" : "manual", loop: false }),
    [autoPlay, settings],
  )
  const stage = (
    <AnimationPreview
      className={cn(
        "overflow-clip rounded-none! border-0 bg-muted",
        card ? "min-h-36 px-4 py-6" : "min-h-56 sm:min-h-64",
      )}
    >
      <Component
        ref={player}
        text={text}
        config={config}
        suspendWhenHidden
        onStatus={setStatus}
        className={cn(
          "w-full font-semibold",
          card
            ? "text-xl leading-7 tracking-tight"
            : "text-3xl leading-tight tracking-tight sm:text-4xl",
        )}
      />
    </AnimationPreview>
  )
  const replayProps = {
    disabled: status === "reduced",
    onClick: () => player.current?.replay(),
    "data-cue": "pop",
  }

  if (card) {
    return (
      <article
        aria-labelledby={`${id}-name`}
        data-playback={status}
        className="relative min-w-0 rounded-panel border border-border bg-background"
      >
        <Link
          href={animationPath(id)}
          prefetch={false}
          aria-labelledby={`${id}-name`}
          className="group block overflow-hidden rounded-panel focus-visible:-outline-offset-2"
        >
          {stage}
          <div className="min-h-18 border-t border-border py-3 pr-15 pl-4">
            <h3 id={`${id}-name`} className="group-hover:underline group-hover:underline-offset-4">
              {name}
            </h3>
            <p className="text-muted-foreground">{category}</p>
          </div>
        </Link>
        <IconButton
          {...replayProps}
          aria-label={`Replay ${name}`}
          title={`Replay ${name}`}
          variant="ghost"
          className="absolute right-2 bottom-3"
        >
          <RotateCw aria-hidden="true" />
        </IconButton>
      </article>
    )
  }

  return (
    <div className="min-w-0 overflow-clip rounded-panel border border-border bg-background">
      {stage}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border p-3 sm:px-4">
        <p role="status" data-playback={status} className="text-secondary">
          {playbackLabel[status]}
        </p>
        <Button {...replayProps} variant="outline" className="focus-visible:-outline-offset-2">
          <RotateCw aria-hidden="true" /> Replay
        </Button>
      </div>
    </div>
  )
}
