"use client"

import { useEffect, useImperativeHandle, useRef } from "react"
import type { Ref } from "react"
import { normalizeConfig, type AnimationConfig } from "./config"
import { createPlayback, type PlaybackControls, type PlaybackStatus } from "./playback"
import type { AnimationEffect } from "./types"
import "./animation.css"

type TextAnimationProps = {
  text: string
  config: Partial<AnimationConfig>
  className?: string
  locale?: string
  forceReducedMotion?: boolean
  onStatus?: (status: PlaybackStatus) => void
  ref?: Ref<PlaybackControls>
}

export function defineAnimation<const Effect extends AnimationEffect>(effect: Effect) {
  function AnimationComponent({
    text,
    config,
    locale,
    className,
    forceReducedMotion = false,
    onStatus,
    ref,
  }: TextAnimationProps) {
    const source = useRef<HTMLDivElement>(null)
    const overlay = useRef<HTMLDivElement>(null)
    const playback = useRef<PlaybackControls>(null)

    useEffect(() => {
      if (!source.current || !overlay.current) return
      const player = createPlayback(
        source.current,
        overlay.current,
        effect,
        normalizeConfig(effect.defaults, config),
        forceReducedMotion,
        locale,
        (status) => onStatus?.(status),
      )
      playback.current = player.controls
      return () => {
        playback.current = null
        player.dispose()
      }
    }, [text, config, locale, forceReducedMotion, onStatus])

    useImperativeHandle(
      ref,
      () => ({
        play: () => playback.current?.play(),
        pause: () => playback.current?.pause(),
        resume: () => playback.current?.resume(),
        replay: () => playback.current?.replay(),
        reset: () => playback.current?.reset(),
        activate: () => playback.current?.activate(),
      }),
      [],
    )

    return (
      <div className={className ? `tm-text ${className}` : "tm-text"} lang={locale} dir="auto">
        <div ref={source} className="tm-source">
          {text}
        </div>
        <div ref={overlay} className="tm-overlay" aria-hidden="true" />
      </div>
    )
  }

  return { ...effect, Component: AnimationComponent }
}
