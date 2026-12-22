"use client"

import { useState } from "react"
import { Toggle } from "@/components/ui/selection"
import { animationRegistry } from "@/lib/animation/registry"
import { Preview } from "./preview"

const samples = ["soft-reveal", "typewriter", "wave"].map((id) =>
  animationRegistry.find((effect) => effect.id === id)!,
)

export function HeroStudio() {
  const [example, setExample] = useState(samples[0]!)

  return (
    <div className="grid gap-3">
      <div role="group" aria-label="Hero animation" className="flex flex-wrap gap-2">
        {samples.map((sample) => (
          <Toggle
            key={sample.id}
            pressed={example === sample}
            onPressedChange={() => setExample(sample)}
          >
            {sample.name}
          </Toggle>
        ))}
      </div>
      <Preview key={example.id} effect={example} text="Words in motion." autoPlay />
    </div>
  )
}

export function PreviewGrid({ ids }: { ids: string[] }) {
  return (
    <div className="grid min-w-0 gap-3 sm:grid-cols-2">
      {ids.map((id) => (
        <Preview key={id} effect={animationRegistry.find((effect) => effect.id === id)!} card />
      ))}
    </div>
  )
}
