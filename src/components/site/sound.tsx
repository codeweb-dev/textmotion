"use client"

import { useEffect, useRef, useState } from "react"

export function useInteractionSounds() {
  const [enabled, setEnabled] = useState(false)
  const audio = useRef<HTMLAudioElement | null>(null)

  useEffect(() => () => audio.current?.pause(), [])

  function play(cue: "click" | "pop") {
    if (!enabled) return
    audio.current?.pause()
    const next = new Audio(`/sounds/${cue}.wav`)
    audio.current = next
    void next.play().catch(() => {
      if (audio.current === next) setEnabled(false)
    })
  }

  function setSound(pressed: boolean) {
    audio.current?.pause()
    audio.current = null
    setEnabled(pressed)
  }

  return { enabled, play, setSound }
}
