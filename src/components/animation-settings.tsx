"use client"

import type { Dispatch, SetStateAction } from "react"
import { BezierEditor } from "@/components/playground/bezier-editor"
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
import {
  defaultCustomBezier,
  easingLabels,
  numberLimits,
  type AnimationConfig,
  type AnimationProperty,
} from "@/lib/animation/config"
import type { TextUnit } from "@/lib/animation/types"
import { unitLabels } from "@/lib/animation/units"

const labels: Record<Exclude<AnimationProperty, "customBezier">, string> = {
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
  unit: "Segmentation",
}

const choices = {
  easing: easingLabels,
  direction: { forward: "Forward", reverse: "Reverse" },
  trigger: { manual: "Manual", visible: "On view", interaction: "On activation" },
  phase: { entrance: "Entrance", exit: "Exit" },
}

function numericProperty(key: AnimationProperty): key is keyof typeof numberLimits {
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
  supportedUnits,
  activeUnit,
  onUnitChange,
  onDiscreteChange,
  legend = "Animation settings",
  className,
}: {
  id: string
  properties: readonly AnimationProperty[]
  config: AnimationConfig
  setConfig: Dispatch<SetStateAction<AnimationConfig>>
  supportedUnits?: readonly TextUnit[]
  activeUnit?: TextUnit
  onUnitChange?: (unit: TextUnit) => void
  onDiscreteChange?: (key: AnimationProperty) => void
  legend?: string
  className?: string
}) {
  function edit<Key extends AnimationProperty>(key: Key, value: AnimationConfig[Key]) {
    setConfig((previous) => {
      if (key === "easing" && value === "custom") {
        return {
          ...previous,
          easing: "custom",
          customBezier: previous.customBezier ?? defaultCustomBezier,
        }
      }
      return { ...previous, [key]: value }
    })
    onDiscreteChange?.(key)
  }

  const showUnit = Boolean(
    supportedUnits && supportedUnits.length > 1 && activeUnit && onUnitChange,
  )

  return (
    <ControlGroup legend={legend} className={className ?? "grid-cols-1 min-[440px]:grid-cols-2"}>
      {showUnit && supportedUnits && activeUnit && onUnitChange && (
        <div className="grid min-w-0 gap-1">
          <Label htmlFor={`${id}-unit`}>{labels.unit}</Label>
          <Select value={activeUnit} onValueChange={(value) => onUnitChange(value as TextUnit)}>
            <SelectTrigger id={`${id}-unit`}>
              <SelectValue placeholder={unitLabels[activeUnit]} />
            </SelectTrigger>
            <SelectContent>
              {supportedUnits.map((unit) => (
                <SelectItem key={unit} value={unit}>
                  {unitLabels[unit]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      {properties.map((key) => {
        if (key === "customBezier" || key === "unit") return null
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
                <span className="specimen-label text-secondary tabular-nums" aria-hidden="true">
                  {value}
                </span>
              </div>
              <Slider
                aria-labelledby={controlId}
                value={[config[key]]}
                valueText={(next) => formatValue(key, next)}
                disabled={key === "repeat" && config.loop}
                {...numberLimits[key]}
                onValueChange={([next]) => {
                  if (next !== undefined) edit(key, next)
                }}
              />
            </div>
          )
        }
        const options: Record<string, string> = choices[key]
        return (
          <div className="contents" key={key}>
            <div className="grid min-w-0 gap-1">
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
            {key === "easing" && config.easing === "custom" && (
              <BezierEditor
                id={controlId}
                value={config.customBezier ?? defaultCustomBezier}
                onChange={(next) => edit("customBezier", next)}
              />
            )}
          </div>
        )
      })}
    </ControlGroup>
  )
}
