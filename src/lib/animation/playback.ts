import type { AnimationConfig } from "./config"
import { createLayers } from "./layers"
import type { AnimationEffect } from "./types"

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

export function createPlayback(
  source: HTMLElement,
  overlay: HTMLElement,
  effect: AnimationEffect,
  config: AnimationConfig,
  forceReducedMotion: boolean,
  locale: string | undefined,
  onStatus: (status: PlaybackStatus) => void,
) {
  let active: Animation[] = []
  let wantsToPlay = false
  let visible = typeof IntersectionObserver !== "function"
  let autoStarted = false
  let status: PlaybackStatus
  const media = window.matchMedia("(prefers-reduced-motion: reduce)")
  const reduced = () => forceReducedMotion || media.matches
  const continuous = config.loop || effect.kinds.includes("continuous")

  function report(next: PlaybackStatus) {
    if (status === next) return
    status = next
    onStatus(next)
  }

  function clear() {
    const previous = active
    active = []
    previous.forEach((animation) => animation.cancel())
    overlay.replaceChildren()
    delete source.dataset.animated
  }

  function sync() {
    if (!active.length) return
    const suspend = continuous && (!visible || document.hidden)
    const play = wantsToPlay && !suspend
    for (const animation of active) {
      if (animation.playState === "finished") continue
      if (play && animation.playState === "paused") animation.play()
      if (!play && animation.playState === "running") animation.pause()
    }
    report(play ? "playing" : wantsToPlay ? "suspended" : "paused")
  }

  function start(time: CSSNumberish = 0) {
    clear()
    if (reduced()) {
      report("reduced")
      return
    }
    if (typeof source.animate !== "function") {
      report("static")
      return
    }

    const groups = createLayers(source, overlay, effect.unit, locale)
    const run = groups.length ? effect.animate(groups, config) : []
    if (!run.length) {
      clear()
      report("static")
      return
    }

    source.dataset.animated = ""
    active = run
    for (const animation of run) animation.currentTime = time
    sync()
    void Promise.all(run.map((animation) => animation.finished)).then(
      () => {
        if (active !== run) return
        clear()
        if (effect.kinds.includes("exit") && config.phase === "exit") source.dataset.animated = ""
        report("finished")
      },
      () => {
        // Cancellation rejects the native finished promise.
      },
    )
  }

  function replay() {
    autoStarted = true
    wantsToPlay = true
    start()
  }

  function resume() {
    if (!active.length) return
    wantsToPlay = true
    sync()
  }

  function maybeAutoPlay() {
    if (config.trigger === "visible" && visible && !document.hidden && !reduced() && !autoStarted) {
      replay()
    }
  }

  function onVisibility() {
    sync()
    maybeAutoPlay()
  }

  function onMediaChange() {
    clear()
    report(reduced() ? "reduced" : "ready")
    maybeAutoPlay()
  }

  function onSelectionChange() {
    const selection = window.getSelection()
    source.toggleAttribute(
      "data-selected",
      Boolean(selection && !selection.isCollapsed && selection.containsNode(source, true)),
    )
  }

  const intersection =
    typeof IntersectionObserver === "function"
      ? new IntersectionObserver(([entry]) => {
          visible = entry?.isIntersecting ?? false
          onVisibility()
        })
      : null
  intersection?.observe(source)
  let width = source.getBoundingClientRect().width
  let height = source.getBoundingClientRect().height

  function rebuild() {
    const time = active[0]?.currentTime
    if (time != null) start(time)
  }

  const resize =
    typeof ResizeObserver === "function"
      ? new ResizeObserver(([entry]) => {
          if (!entry) return
          const { width: nextWidth, height: nextHeight } = entry.contentRect
          if (width === nextWidth && height === nextHeight) return
          width = nextWidth
          height = nextHeight
          rebuild()
        })
      : null
  resize?.observe(source)
  document.fonts?.addEventListener("loadingdone", rebuild)
  document.addEventListener("visibilitychange", onVisibility)
  document.addEventListener("selectionchange", onSelectionChange)
  onSelectionChange()
  media.addEventListener("change", onMediaChange)
  report(reduced() ? "reduced" : "ready")
  maybeAutoPlay()

  const controls: PlaybackControls = {
    play: () => {
      if (active.length) resume()
      else replay()
    },
    pause: () => {
      wantsToPlay = false
      sync()
    },
    resume,
    replay,
    reset: () => {
      autoStarted = true
      wantsToPlay = false
      clear()
      report(reduced() ? "reduced" : "ready")
    },
    activate: () => {
      if (config.trigger === "interaction") replay()
    },
  }

  return {
    controls,
    dispose() {
      clear()
      delete source.dataset.selected
      intersection?.disconnect()
      resize?.disconnect()
      document.fonts?.removeEventListener("loadingdone", rebuild)
      document.removeEventListener("visibilitychange", onVisibility)
      document.removeEventListener("selectionchange", onSelectionChange)
      media.removeEventListener("change", onMediaChange)
    },
  }
}
