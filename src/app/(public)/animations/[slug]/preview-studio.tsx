"use client"

import { useState } from "react"
import { AnimationSettings } from "@/components/animation-settings"
import { Preview } from "@/components/site/preview"
import { fieldClass, Label } from "@/components/ui/fields"
import type { AnimationProperty } from "@/lib/animation/config"
import { animationRegistry } from "@/lib/animation/registry"

const basicControls: readonly AnimationProperty[] = ["duration", "stagger", "intensity", "fromText"]

export function PreviewStudio({ id }: { id: string }) {
  const effect = animationRegistry.find((entry) => entry.id === id)!
  const [text, setText] = useState(effect.previewText)
  const [settings, setSettings] = useState(effect.defaults)

  return (
    <section aria-label="Animation preview" className="grid min-w-0 gap-4">
      <Preview effect={effect} text={text} settings={settings} />
      <div className="grid gap-2">
        <Label htmlFor="preview-text">Preview text</Label>
        <textarea
          id="preview-text"
          name="preview-text"
          rows={2}
          value={text}
          onChange={(event) => setText(event.target.value)}
          className={`${fieldClass} resize-y py-2`}
        />
      </div>
      <AnimationSettings
        id={id}
        properties={basicControls.filter((property) => effect.properties.includes(property))}
        config={settings}
        setConfig={setSettings}
      />
    </section>
  )
}
