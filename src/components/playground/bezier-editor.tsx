"use client"

import { useRef, useState } from "react"
import { Input, Label } from "@/components/ui/fields"
import {
  bezierLimits,
  formatCubicBezier,
  normalizeBezier,
  type CubicBezier,
} from "@/lib/animation/config"

const SIZE = 160
const PAD = 24
const PLOT = SIZE - PAD * 2

function toSvg(x: number, y: number) {
  return {
    cx: PAD + x * PLOT,
    cy: PAD + (1 - y) * PLOT,
  }
}

function fromSvg(svgX: number, svgY: number) {
  return {
    x: (svgX - PAD) / PLOT,
    y: 1 - (svgY - PAD) / PLOT,
  }
}

const fields = [
  { key: "x1", index: 0, label: "X1", min: bezierLimits.x.min, max: bezierLimits.x.max },
  { key: "y1", index: 1, label: "Y1", min: bezierLimits.y.min, max: bezierLimits.y.max },
  { key: "x2", index: 2, label: "X2", min: bezierLimits.x.min, max: bezierLimits.x.max },
  { key: "y2", index: 3, label: "Y2", min: bezierLimits.y.min, max: bezierLimits.y.max },
] as const

export function BezierEditor({
  id,
  value,
  onChange,
}: {
  id: string
  value: CubicBezier
  onChange: (next: CubicBezier) => void
}) {
  const bezier = normalizeBezier(value)
  const [x1, y1, x2, y2] = bezier
  const svgRef = useRef<SVGSVGElement>(null)
  const [dragging, setDragging] = useState<1 | 2 | null>(null)

  const start = toSvg(0, 0)
  const end = toSvg(1, 1)
  const p1 = toSvg(x1, Math.min(1.4, Math.max(-0.4, y1)))
  const p2 = toSvg(x2, Math.min(1.4, Math.max(-0.4, y2)))

  const path = `M ${start.cx} ${start.cy} C ${p1.cx} ${p1.cy}, ${p2.cx} ${p2.cy}, ${end.cx} ${end.cy}`

  function updateFromPointer(clientX: number, clientY: number, handle: 1 | 2) {
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0 || rect.height === 0) return
    const svgX = ((clientX - rect.left) / rect.width) * SIZE
    const svgY = ((clientY - rect.top) / rect.height) * SIZE
    const point = fromSvg(svgX, svgY)
    const next: CubicBezier = [...bezier]
    if (handle === 1) {
      next[0] = point.x
      next[1] = point.y
    } else {
      next[2] = point.x
      next[3] = point.y
    }
    onChange(normalizeBezier(next))
  }

  function updatePoint(index: 0 | 1 | 2 | 3, raw: string) {
    const parsed = Number(raw)
    if (!Number.isFinite(parsed)) return
    const next: CubicBezier = [...bezier]
    next[index] = parsed
    onChange(normalizeBezier(next))
  }

  return (
    <div className="col-span-full grid min-w-0 gap-3 rounded-field border border-border bg-muted/50 p-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-semibold">Custom cubic Bézier</span>
        <code className="specimen-label text-secondary tabular-nums">
          {formatCubicBezier(bezier)}
        </code>
      </div>
      <div className="flex flex-wrap items-start gap-4">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          role="img"
          aria-label={`Cubic Bézier curve ${formatCubicBezier(bezier)}`}
          className="size-36 shrink-0 touch-none rounded-field border border-border bg-background select-none"
          onPointerMove={(event) => {
            if (dragging) updateFromPointer(event.clientX, event.clientY, dragging)
          }}
          onPointerUp={() => setDragging(null)}
          onPointerCancel={() => setDragging(null)}
        >
          <rect
            x={PAD}
            y={PAD}
            width={PLOT}
            height={PLOT}
            fill="none"
            stroke="var(--border)"
            strokeWidth="1"
          />
          <line
            x1={start.cx}
            y1={start.cy}
            x2={end.cx}
            y2={end.cy}
            stroke="var(--border)"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          <line
            x1={start.cx}
            y1={start.cy}
            x2={p1.cx}
            y2={p1.cy}
            stroke="var(--input)"
            strokeWidth="1.5"
          />
          <line
            x1={end.cx}
            y1={end.cy}
            x2={p2.cx}
            y2={p2.cy}
            stroke="var(--input)"
            strokeWidth="1.5"
          />
          <path d={path} fill="none" stroke="var(--foreground)" strokeWidth="2.5" />
          <circle cx={start.cx} cy={start.cy} r="3.5" fill="var(--foreground)" />
          <circle cx={end.cx} cy={end.cy} r="3.5" fill="var(--foreground)" />
          <circle
            cx={p1.cx}
            cy={p1.cy}
            r="7"
            fill="var(--background)"
            stroke="var(--foreground)"
            strokeWidth="2"
            className="cursor-grab active:cursor-grabbing"
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId)
              setDragging(1)
              updateFromPointer(event.clientX, event.clientY, 1)
            }}
          />
          <circle
            cx={p2.cx}
            cy={p2.cy}
            r="7"
            fill="var(--foreground)"
            stroke="var(--background)"
            strokeWidth="2"
            className="cursor-grab active:cursor-grabbing"
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId)
              setDragging(2)
              updateFromPointer(event.clientX, event.clientY, 2)
            }}
          />
        </svg>
        <div className="grid min-w-36 flex-1 grid-cols-2 gap-2">
          {fields.map(({ key, index, label, min, max }) => (
            <div key={key} className="grid gap-1">
              <Label htmlFor={`${id}-${key}`} className="specimen-label text-secondary">
                {label}
              </Label>
              <Input
                id={`${id}-${key}`}
                type="number"
                inputMode="decimal"
                step={0.01}
                min={min}
                max={max}
                value={bezier[index]}
                onChange={(event) => updatePoint(index, event.target.value)}
                className="min-h-10 px-2.5 font-mono text-[13px] tabular-nums"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
