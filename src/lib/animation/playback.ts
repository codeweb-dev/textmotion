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
  suspendWhenHidden = false,
) {
  let active: Animation[] = []
  let wantsToPlay = false
  let pending = false
  let visible = typeof IntersectionObserver !== "function"
  let autoStarted = false
  let status: PlaybackStatus
  const media = window.matchMedia("(prefers-reduced-motion: reduce)")
  const reduced = () => forceReducedMotion || media.matches
  const suspendOffscreen = suspendWhenHidden || config.loop || effect.kinds.includes("continuous")
  const hidden = () => !visible || document.hidden

  function report(next: PlaybackStatus) {
    if (status === next) return
    status = next
    onStatus(next)
  }

  function clear() {
    const previous = active
    active = []
    previous.forEach((animation) => animation.cancel())
    resize?.disconnect()
    overlay.replaceChildren()
    delete source.dataset.animated
    delete source.dataset.selected
  }

  function sync() {
    if (!active.length) return
    const suspend = suspendOffscreen && hidden()
    const play = wantsToPlay && !suspend
    for (const animation of active) {
      if (animation.playState === "finished") continue
      if (play && animation.playState === "paused") animation.play()
      if (!play && animation.playState === "running") animation.pause()
    }
    report(play ? "playing" : wantsToPlay ? "suspended" : "paused")
  }

  function start(time: CSSNumberish = 0) {
    pending = false
    clear()
    if (reduced()) {
      report("reduced")
      return
    }
    if (typeof source.animate !== "function") {
      report("static")
      return
    }

    let run: Animation[]
    try {
      const groups = createLayers(source, overlay, effect.unit, locale)
      run = groups.length ? effect.animate(groups, config) : []
    } catch {
      overlay.getAnimations?.({ subtree: true }).forEach((animation) => animation.cancel())
      run = []
    }
    if (!run.length) {
      clear()
      report("static")
      return
    }

    const bounds = source.getBoundingClientRect()
    width = bounds.width
    height = bounds.height
    resize?.observe(source)
    source.dataset.animated = ""
    active = run
    onSelectionChange()
    for (const animation of run) animation.currentTime = time
    sync()
    void Promise.all(run.map((animation) => animation.finished)).then(
      () => {
        if (active !== run) return
        clear()
        if (effect.kinds.includes("exit") && config.phase === "exit") {
          source.dataset.animated = ""
          onSelectionChange()
        }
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
    if (suspendWhenHidden && hidden() && !reduced()) {
      clear()
      pending = true
      report("suspended")
    } else start()
  }

  function resume() {
    wantsToPlay = true
    if (pending && !hidden()) start()
    else if (pending) report("suspended")
    else sync()
  }

  function maybeAutoPlay() {
    if (config.trigger === "visible" && visible && !document.hidden && !reduced() && !autoStarted) {
      replay()
    }
  }

  function onVisibility() {
    if (pending && wantsToPlay && !hidden()) start()
    else sync()
    maybeAutoPlay()
  }

  function onMediaChange() {
    pending = false
    clear()
    report(reduced() ? "reduced" : "ready")
    maybeAutoPlay()
  }

  function onSelectionChange() {
    if (!source.hasAttribute("data-animated")) return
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
  let width = 0
  let height = 0

  function rebuild() {
    const time = active[0]?.currentTime
    if (time != null) start(time)
  }

  const resize =
    typeof ResizeObserver === "function"
      ? new ResizeObserver(([entry]) => {
          if (!entry) return
          const { width: nextWidth, height: nextHeight } = entry.contentRect
          if (Math.abs(width - nextWidth) < 0.1 && Math.abs(height - nextHeight) < 0.1) return
          width = nextWidth
          height = nextHeight
          rebuild()
        })
      : null
  document.fonts?.addEventListener("loadingdone", rebuild)
  document.addEventListener("visibilitychange", onVisibility)
  document.addEventListener("selectionchange", onSelectionChange)
  media.addEventListener("change", onMediaChange)
  report(reduced() ? "reduced" : "ready")
  maybeAutoPlay()

  const controls: PlaybackControls = {
    play: () => {
      if (active.length || pending) resume()
      else replay()
    },
    pause: () => {
      wantsToPlay = false
      if (pending) report("paused")
      else sync()
    },
    resume,
    replay,
    reset: () => {
      autoStarted = true
      wantsToPlay = false
      pending = false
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
      intersection?.disconnect()
      resize?.disconnect()
      document.fonts?.removeEventListener("loadingdone", rebuild)
      document.removeEventListener("visibilitychange", onVisibility)
      document.removeEventListener("selectionchange", onSelectionChange)
      media.removeEventListener("change", onMediaChange)
    },
  }
}
