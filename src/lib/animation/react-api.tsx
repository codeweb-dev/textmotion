"use client"

import { useEffect, useImperativeHandle, useRef } from "react"
import type { Ref } from "react"
import { defaults } from "./config"
import type {
  AnimationConfig,
  MountedTextMotion,
  PlaybackControls,
  PlaybackOptions,
} from "./public-types"

export type TextAnimationProps<Config = Partial<AnimationConfig>> = PlaybackOptions<Config> & {
  text: string
  className?: string
  ref?: Ref<PlaybackControls>
}

export function useTextMotion() {
  return useRef<PlaybackControls>(null)
}

const configKeys = [...Object.keys(defaults), "customBezier", "unit"]

export function createTextAnimation(
  mount: (root: HTMLElement, options: PlaybackOptions) => MountedTextMotion,
  normalize = (config: Partial<AnimationConfig>) => config,
) {
  function TextMotion({
    text,
    config,
    locale,
    className,
    forceReducedMotion = false,
    suspendWhenHidden = false,
    onStatus,
    ref,
  }: TextAnimationProps) {
    const root = useRef<HTMLDivElement>(null)
    const playback = useRef<PlaybackControls>(null)
    const onStatusRef = useRef(onStatus)

    useEffect(() => {
      onStatusRef.current = onStatus
    }, [onStatus])

    const signature = JSON.stringify(normalize(config ?? {}), configKeys)

    useEffect(() => {
      if (!root.current) return
      const player = mount(root.current, {
        config: JSON.parse(signature) as Partial<AnimationConfig>,
        forceReducedMotion,
        locale,
        onStatus: (status) => onStatusRef.current?.(status),
        suspendWhenHidden,
      })
      playback.current = player.controls
      return () => {
        playback.current = null
        player.dispose()
      }
    }, [text, signature, locale, forceReducedMotion, suspendWhenHidden])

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
      <div
        ref={root}
        className={className ? `tm-text ${className}` : "tm-text"}
        lang={locale}
        dir="auto"
      >
        <div className="tm-source">{text}</div>
        <div className="tm-overlay" aria-hidden="true" />
      </div>
    )
  }

  return TextMotion
}
