"use client"

import type { Dispatch, SetStateAction } from "react"
import { fieldClass, Label } from "@/components/ui/fields"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
  Toggle,
} from "@/components/ui/selection"
import { ControlGroup } from "@/components/ui/specimens"
import { numberLimits, type AnimationConfig, type AnimationProperty } from "@/lib/animation/config"

const labels = {
  duration: "Duration",
  delay: "Delay",
  stagger: "Stagger",
  easing: "Easing",
  speed: "Speed",
  direction: "Direction",
  repeat: "Repeat",
  loop: "Loop",
  trigger: "Trigger",
  intensity: "Intensity",
  phase: "Phase",
  fromText: "Starting text",
}

const choices = {
  easing: { "ease-out": "Ease out", "ease-in-out": "Ease in and out", linear: "Linear" },
  direction: { forward: "Forward", reverse: "Reverse" },
  trigger: { manual: "Manual", visible: "On view", interaction: "On activation" },
  phase: { entrance: "Entrance", exit: "Exit" },
}

function numericProperty(key: keyof AnimationConfig): key is keyof typeof numberLimits {
  return Object.hasOwn(numberLimits, key)
}

function formatValue(key: keyof typeof numberLimits, value: number) {
  if (key === "speed") return `${value}×`
  if (key === "intensity") return `${Math.round(value * 100)}%`
  if (key === "repeat") return String(value)
  return `${value} ms`
}

export function AnimationSettings({
  id,
  properties,
  config,
  setConfig,
}: {
  id: string
  properties: readonly AnimationProperty[]
  config: AnimationConfig
  setConfig: Dispatch<SetStateAction<AnimationConfig>>
}) {
  function edit<Key extends AnimationProperty>(key: Key, value: AnimationConfig[Key]) {
    setConfig((previous) => ({ ...previous, [key]: value }))
  }

  return (
    <ControlGroup legend="Animation settings" className="grid-cols-1 min-[440px]:grid-cols-2">
      {properties.map((key) => {
        const controlId = `${id}-${key}`
        if (key === "fromText") {
          return (
            <div key={key} className="col-span-full grid min-w-0 gap-1">
              <Label htmlFor={controlId}>{labels[key]}</Label>
              <textarea
                id={controlId}
                rows={2}
                value={config[key]}
                className={`${fieldClass} resize-y py-2`}
                onChange={(event) => edit(key, event.target.value)}
              />
            </div>
          )
        }
        if (key === "loop") {
          return (
            <Toggle
              key={key}
              pressed={config.loop}
              onPressedChange={(value) => edit(key, value)}
              className="self-end justify-self-start"
            >
              Loop
            </Toggle>
          )
        }
        if (numericProperty(key)) {
          const value = formatValue(key, config[key])
          return (
            <div className="grid min-w-0 gap-1" key={key}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                <span id={controlId} className="font-semibold">
                  {labels[key]}
                </span>
                <span className="specimen-label text-secondary" aria-hidden="true">
                  {value}
                </span>
              </div>
              <Slider
                aria-labelledby={controlId}
                value={[config[key]]}
                valueText={(value) => formatValue(key, value)}
                disabled={key === "repeat" && config.loop}
                {...numberLimits[key]}
                onValueChange={([value]) => {
                  if (value !== undefined) edit(key, value)
                }}
              />
            </div>
          )
        }
        const options: Record<string, string> = choices[key]
        return (
          <div className="grid min-w-0 gap-1" key={key}>
            <Label htmlFor={controlId}>{labels[key]}</Label>
            <Select
              value={config[key]}
              onValueChange={(value) => edit(key, value as AnimationConfig[typeof key])}
            >
              <SelectTrigger id={controlId}>
                <SelectValue placeholder={options[config[key]]} />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(options).map(([value, label]) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )
      })}
    </ControlGroup>
  )
}
