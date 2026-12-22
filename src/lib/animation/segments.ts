export type SplitUnit = "character" | "word"

export function segmentText(text: string, unit: SplitUnit, locale?: string) {
  const granularity = unit === "character" ? "grapheme" : "word"
  return Array.from(
    new Intl.Segmenter(locale, { granularity }).segment(text),
    ({ segment, index }) => ({
      text: segment,
      index,
    }),
  )
}
