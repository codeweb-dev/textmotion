import { segmentText } from "./segments"
import type { TextLayer, TextUnit } from "./types"

const layerLimit = 160
const mirrorLimit = 96_000
const joinedScript =
  /[\p{Script=Arabic}\p{Script=Syriac}\p{Script=Mongolian}\p{Script=Nko}\p{Script=Adlam}]/u
const commonLigature = /^(ffi|ffl|ff|fi|fl)/u

function shapedSegments(
  text: string,
  unit: "character" | "word",
  locale: string | undefined,
  ligatures: string,
) {
  const parts = segmentText(text, unit, locale)
  if (unit === "word") return parts.filter((part) => part.text.trim())
  const result: typeof parts = []
  let joined = false
  let through = 0
  for (const part of parts) {
    const nextJoined = joinedScript.test(part.text)
    const previous = result.at(-1)
    if (previous && ((joined && nextJoined) || part.index < through)) {
      previous.text += part.text
    } else if (part.text.trim()) {
      result.push(part)
      if (ligatures !== "none" && !ligatures.includes("no-common-ligatures") && part.text === "f") {
        through =
          part.index +
          (text.slice(part.index, part.index + 3).match(commonLigature)?.[0].length ?? 0)
      }
    }
    joined = nextJoined
  }
  return result
}

type Box = Pick<DOMRect, "left" | "right" | "top" | "bottom">

function union(rects: Box[]) {
  return {
    left: Math.min(...rects.map((rect) => rect.left)),
    right: Math.max(...rects.map((rect) => rect.right)),
    top: Math.min(...rects.map((rect) => rect.top)),
    bottom: Math.max(...rects.map((rect) => rect.bottom)),
  }
}

function rowsOf(boxes: Box[], lineHeight: number) {
  const rows: Box[][] = []
  for (const box of boxes.sort((a, b) => a.top - b.top || a.left - b.left)) {
    const row = rows.at(-1)
    if (row && box.top - row[0]!.top < lineHeight / 2) row.push(box)
    else rows.push([box])
  }
  return rows
}

// The mirror keeps font shaping, bidi order, and wrapping tied to the selectable source.
export function createLayers(
  source: HTMLElement,
  overlay: HTMLElement,
  unit: TextUnit,
  locale?: string,
) {
  const text = source.textContent ?? ""
  if (!text.trim()) return []
  if (unit === "text") {
    const element = document.createElement("div")
    element.textContent = text
    overlay.append(element)
    return [[{ element, text }]]
  }

  const node = source.firstChild
  // shortcut: bound measurement and duplicated text, revisit for document-length effects.
  if (!node || text.length > (unit === "character" ? 512 : 2048)) return []
  const style = getComputedStyle(source)
  const fontSize = parseFloat(style.fontSize)
  const lineHeight = parseFloat(style.lineHeight) || fontSize * 1.2
  const bounds = source.getBoundingClientRect()
  const range = document.createRange()

  function getRects(start: number, end: number) {
    range.setStart(node!, start)
    range.setEnd(node!, end)
    return Array.from(range.getClientRects()).filter((rect) => rect.width > 0)
  }

  let groups: { text: string; rects: Box[] }[]
  if (unit === "line") {
    groups = rowsOf(getRects(0, text.length), lineHeight).map((row) => ({
      text,
      rects: [union(row)],
    }))
  } else {
    if (typeof Intl.Segmenter !== "function") return []
    const parts = shapedSegments(text, unit, locale, style.fontVariantLigatures)
    if (parts.length > layerLimit || text.length * parts.length > mirrorLimit) return []
    groups = []
    for (const part of parts) {
      const rects = getRects(part.index, part.index + part.text.length)
      if (!rects.length) continue
      const previous = groups.at(-1)
      const before = previous?.rects[0]
      const after = rects[0]!
      if (
        previous &&
        before &&
        previous.rects.length === 1 &&
        rects.length === 1 &&
        Math.abs(before.top - after.top) < lineHeight / 2 &&
        Math.min(before.right, after.right) - Math.max(before.left, after.left) > 0.75
      ) {
        previous.text += part.text
        previous.rects = [union([before, after])]
      } else {
        groups.push({ text: part.text, rects })
      }
    }
  }

  const boxes = groups.flatMap(({ rects }) => rects)
  if (boxes.length > layerLimit || text.length * boxes.length > mirrorLimit) return []

  const overhang = fontSize * 0.15
  const rows = rowsOf(boxes, lineHeight)
  const rowBounds = rows.map(union)
  const margins = new Map<Box, string>()
  for (const [index, row] of rows.entries()) {
    const bounds = rowBounds[index]!
    const above = rowBounds[index - 1]
    const below = rowBounds[index + 1]
    const topEdge = above ? (above.bottom + bounds.top) / 2 : -Infinity
    const bottomEdge = below ? (bounds.bottom + below.top) / 2 : Infinity
    row.sort((a, b) => a.left - b.left)
    for (const [column, box] of row.entries()) {
      const previous = row[column - 1]
      const next = row[column + 1]
      const left = previous
        ? Math.min(overhang, Math.max(0, (box.left - previous.right) / 2))
        : overhang
      const right = next ? Math.min(overhang, Math.max(0, (next.left - box.right) / 2)) : overhang
      const top = Math.max(-overhang, topEdge - box.top)
      const bottom = Math.max(-overhang, box.bottom - bottomEdge)
      margins.set(box, `inset(${top}px ${-right}px ${bottom}px ${-left}px)`)
    }
  }

  const fragment = document.createDocumentFragment()
  const layers = groups.map(({ text: part, rects }) =>
    rects.map((rect): TextLayer => {
      const element = document.createElement("div")
      const crop = document.createElement("div")
      const mirror = document.createElement("div")
      element.className = "tm-fragment"
      crop.className = "tm-crop"
      mirror.className = "tm-mirror"
      const top = rect.top - bounds.top
      const left = rect.left - bounds.left
      Object.assign(element.style, {
        top: `${top}px`,
        left: `${left}px`,
        width: `${rect.right - rect.left}px`,
        height: `${rect.bottom - rect.top}px`,
      })
      crop.style.clipPath = margins.get(rect)!
      Object.assign(mirror.style, {
        top: `${-top}px`,
        left: `${-left}px`,
        width: `${bounds.width}px`,
      })
      mirror.textContent = text
      crop.append(mirror)
      element.append(crop)
      fragment.append(element)
      return { element, text: part }
    }),
  )
  overlay.append(fragment)
  return layers
}
