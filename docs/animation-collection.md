# Phase 4 animation collection

Open [Animation review](http://localhost:3000/animation-review/) with `pnpm dev` running. The review shows the whole collection, effect descriptions, timing controls, and the current owner review status. The shared text field accepts multiline text and restores each effect’s example when cleared. A card’s source disclosure shows the actual effect file and any effect stylesheet. [Desktop](review/collection/desktop.png) · [Mobile](review/collection/mobile.png) · [Mid-playback](review/collection/motion.png) · [Settings and source](review/collection/settings-and-source.png)

## Inventory

The unit is what receives independent motion. A grapheme effect can keep ligatures and cursive runs together to preserve shaping.

| Category       | Effect              | Unit     | Motion                                                           |
| -------------- | ------------------- | -------- | ---------------------------------------------------------------- |
| Reveal         | Soft Reveal         | Text     | Short, quiet vertical entrance or exit                           |
| Reveal         | Blur Reveal         | Line     | Soft focus resolves by rendered line                             |
| Reveal         | Mask Reveal         | Line     | A straight aperture wipes across each line                       |
| Reveal         | Curtain Reveal      | Line     | The line rises through a fixed baseline                          |
| Reveal         | Ink Reveal          | Text     | An uneven edge spreads from a corner                             |
| Reveal         | Line Reveal         | Line     | A drawing rule hands off to the letterforms                      |
| Reveal         | Focus Reveal        | Text     | An elliptical aperture expands and centers                       |
| Reveal         | Split Reveal        | Word     | Alternating words meet from opposite sides                       |
| Typing         | Typewriter          | Grapheme | Discrete character reveal with reserved width                    |
| Typing         | Character Scramble  | Grapheme | Deterministic symbols resolve into the original text             |
| Typing         | Terminal            | Word     | A block cursor hands off between stepped words                   |
| Typing         | Rolling Letters     | Grapheme | A horizontal reel rolls the characters upright                   |
| Typing         | Decoder             | Word     | Stepped horizontal bands uncover each word                       |
| Typing         | Slot Text           | Grapheme | Scrolling digit strips lock into the final text                  |
| Motion         | Wave                | Word     | A phase-shifted rise and fall travels across words               |
| Motion         | Elastic Reveal      | Text     | A sampled spring settles the phrase                              |
| Motion         | Floating Letters    | Grapheme | Alternating heights drift back to the baseline                   |
| Motion         | Magnetic Text       | Word     | Words tilt and pull in from either side of center                |
| Motion         | Ripple              | Grapheme | A pulse of scale passes through the characters                   |
| Motion         | Pendulum            | Text     | A damped swing pivots above the phrase                           |
| Motion         | Domino              | Grapheme | Letters tip from the baseline in a chain reaction                |
| Distortion     | Chromatic Glitch    | Text     | Light and dark registration channels briefly separate            |
| Distortion     | Digital Corruption  | Word     | Hard packet-shaped blocks shift and snap back                    |
| Distortion     | Liquid Warp         | Grapheme | A travelling shear bends and settles the glyphs                  |
| Distortion     | Stretch             | Text     | Glyphs grow tall and narrow before relaxing                      |
| Distortion     | Comic Glitch        | Text     | A bold diagonal print shadow falls out of register               |
| Distortion     | Signal Interference | Text     | Soft scan lines wash over the phrase                             |
| Distortion     | Jitter              | Word     | A damped, pixel-scale registration tremor                        |
| Transformation | Word Morph          | Text     | A starting phrase compresses and dissolves into the final phrase |
| Transformation | Letter Flip         | Grapheme | Letters turn upright around their vertical axes                  |
| Transformation | Perspective Rotate  | Text     | The phrase turns as a single hinged plane                        |
| Transformation | Text Scatter        | Grapheme | Characters burst away from the baseline and return               |
| Transformation | Letter Assembly     | Grapheme | Characters glide home along right-angle paths                    |
| Transformation | Text Compression    | Text     | A horizontally compressed phrase unfolds from one edge           |
| Visual effects | Gradient Flow       | Text     | A broad diagonal gradient flows across glyphs                    |
| Visual effects | Shimmer             | Text     | A fine reflective highlight passes across the text               |
| Visual effects | Tracking            | Grapheme | Spacing opens and returns to the browser’s natural metrics       |
| Visual effects | Spotlight           | Text     | A soft radial contrast pool crosses the phrase                   |
| Visual effects | Ink Bleed           | Text     | Soft ink edges pool and then dry to a crisp impression           |
| Visual effects | Color Sweep         | Text     | A clean edge replaces graphite with ink                          |

## Reuse

Use an effect’s Integration section or the playground for the standalone React and browser modules, styles, types, and package previews. [Distribution guide](distribution.md)

### Inside the project

Each stable ID resolves to a React component and metadata in [the registry](../src/lib/animation/registry.ts). The defaults and property list live with the [effect source](../src/lib/animation/effects/). Every component accepts `text`, optional `config`, `locale`, and a `PlaybackControls` ref. Use a stable configuration object when overriding defaults. Call `replay()` to restart with the latest text and settings. Playback also supports pause, resume, reset, an on-view trigger, and explicit activation.

```tsx
"use client"

import { useRef } from "react"
import { animationRegistry } from "@/lib/animation/registry"
import type { PlaybackControls } from "@/lib/animation/playback"

const { Component: MaskReveal } = animationRegistry.find(({ id }) => id === "mask-reveal")!
const timing = { duration: 740, stagger: 90 }

export function Headline() {
  const player = useRef<PlaybackControls>(null)

  return (
    <>
      <MaskReveal ref={player} text={"Open the frame.\nLook again."} config={timing} />
      <button type="button" onClick={() => player.current?.replay()}>
        Replay
      </button>
    </>
  )
}
```

Word Morph accepts `fromText` for the starting phrase. Keep the starting phrase short enough to fit the final text’s footprint. The animated layer is decorative, so assistive technology reads the final text. Chromatic Glitch and Color Sweep use tonal channels to fit the monochrome system. The animation library is independent of the site’s optional sound cues.

## Limits and checks

- Split effects reserve the original text’s space. The largest supported inputs are 512 UTF-16 units for grapheme effects and 2048 for word and line effects. A run can use up to 160 fragments and 96,000 UTF-16 units of visual mirrors. Larger inputs and missing browser APIs fall back to static text.
- Common Latin ligatures and selected connected scripts move as groups. Font-specific ligatures, very tight kerning, and italic overhang can still show seams mid-animation. The source text, default spacing, and selection remain intact.
- Gallery previews start on request and pause when outside the viewport or when the tab is hidden. Off-screen requests wait without building visual layers. Closed settings and source disclosures keep their controls out of the DOM.
- Use [the browser suite](architecture.md#collection-validation) to replay the validation against the built export. The phase handoff records the checked environments.
