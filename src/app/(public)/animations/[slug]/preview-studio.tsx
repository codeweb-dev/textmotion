"use client"

import { useState } from "react"
import { SlidersHorizontal } from "lucide-react"
import Link from "next/link"
import { AnimationSettings } from "@/components/animation-settings"
import { Integration } from "@/components/integration"
import { Preview } from "@/components/site/preview"
import { Button } from "@/components/ui/button"
import { fieldClass, Label } from "@/components/ui/fields"
import type { AnimationProperty } from "@/lib/animation/config"
import { animationRegistry } from "@/lib/animation/registry"
import { buildPlaygroundUrl } from "@/lib/playground"

const basicControls: readonly AnimationProperty[] = ["duration", "stagger", "intensity", "fromText"]

export function PreviewStudio({ id }: { id: string }) {
  const effect = animationRegistry.find((entry) => entry.id === id)!
  const [text, setText] = useState(effect.previewText)
  const [settings, setSettings] = useState(effect.defaults)
  const playgroundHref = buildPlaygroundUrl(effect, text, settings)

  return (
    <>
      <section aria-label="Animation preview" className="grid min-w-0 gap-4">
        <Preview effect={effect} text={text} settings={settings} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-secondary">Customize timing, easing, colors, and live code.</p>
          <Button asChild variant="outline">
            <Link href={playgroundHref} prefetch={false}>
              <SlidersHorizontal aria-hidden="true" />
              Open in Playground
            </Link>
          </Button>
        </div>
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
      <Integration effect={effect} text={text} config={settings} />
    </>
  )
}
