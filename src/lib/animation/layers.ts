import { segmentText } from "./segments"
import type { TextLayer, TextUnit } from "./types"

const splitTextLimit = 512
const layerLimit = 160

// The mirror keeps shaping, bidi order, and wrapping identical to the selectable source.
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
  // shortcut: keep the mirror count bounded for previews, revisit for document-length animation.
  if (!node || text.length > splitTextLimit) return []
  const bounds = source.getBoundingClientRect()
  const range = document.createRange()
  const lineHeight =
    parseFloat(getComputedStyle(source).lineHeight) ||
    parseFloat(getComputedStyle(source).fontSize) * 1.2

  const getRects = (start: number, end: number) => {
    range.setStart(node, start)
    range.setEnd(node, end)
    return Array.from(range.getClientRects()).filter((rect) => rect.width > 0)
  }

  let groups: { text: string; rects: DOMRect[] }[]
  if (unit === "line") {
    groups = []
    for (const rect of getRects(0, text.length)) {
      const row = groups.find(
        ({ rects: [first] }) => first && Math.abs(first.top - rect.top) < lineHeight / 2,
      )
      if (row) row.rects.push(rect)
      else groups.push({ text, rects: [rect] })
    }
    groups.sort((a, b) => a.rects[0]!.top - b.rects[0]!.top)
  } else {
    if (typeof Intl.Segmenter !== "function") return []
    groups = segmentText(text, unit, locale)
      .filter((part) => part.text.trim())
      .map((part) => ({
        text: part.text,
        rects: getRects(part.index, part.index + part.text.length),
      }))
      .filter(({ rects }) => rects.length > 0)
  }

  if (
    groups.reduce((count, { rects }) => count + (unit === "line" ? 1 : rects.length), 0) >
    layerLimit
  )
    return []

  const fragment = document.createDocumentFragment()
  const layers = groups.map(({ text: part, rects }) => {
    const boxes =
      unit === "line"
        ? [
            {
              left: Math.min(...rects.map((rect) => rect.left)),
              right: Math.max(...rects.map((rect) => rect.right)),
              top: Math.min(...rects.map((rect) => rect.top)),
              bottom: Math.max(...rects.map((rect) => rect.bottom)),
            },
          ]
        : rects
    return boxes.map((rect): TextLayer => {
      const element = document.createElement("div")
      const mirror = document.createElement("div")
      element.className = "tm-fragment"
      mirror.className = "tm-mirror"
      const top = rect.top - bounds.top
      const left = rect.left - bounds.left
      Object.assign(element.style, {
        top: `${top}px`,
        left: `${left}px`,
        width: `${rect.right - rect.left}px`,
        height: `${rect.bottom - rect.top}px`,
      })
      Object.assign(mirror.style, {
        top: `${-top}px`,
        left: `${-left}px`,
        width: `${bounds.width}px`,
      })
      mirror.textContent = text
      element.append(mirror)
      fragment.append(element)
      return { element, text: part }
    })
  })
  overlay.append(fragment)
  return layers
}
