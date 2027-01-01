# Phase 4 animation collection

Open [Animation review](http://localhost:3000/animation-review/) with `pnpm dev` running. The review shows the whole collection, effect descriptions, timing controls, and the current owner review status. The shared text field accepts multiline text and restores each effect’s example when cleared. A card’s source disclosure shows the actual effect file and any effect stylesheet. [Desktop](review/collection/desktop.png) · [Mobile](review/collection/mobile.png) · [Mid-playback](review/collection/motion.png) · [Settings and source](review/collection/settings-and-source.png)

## Inventory

The unit is what receives independent motion. A grapheme effect can keep ligatures and cursive runs together to preserve shaping.

| Category       | Effect              | Unit     | Motion                                                              |
| -------------- | ------------------- | -------- | ------------------------------------------------------------------- |
| Reveal         | Soft Reveal         | Text     | A softly blurred phrase settles into place or recedes               |
| Reveal         | Blur Reveal         | Line     | Each rendered line rises through blur and a restrained overshoot    |
| Reveal         | Mask Reveal         | Line     | A directional aperture crosses each line and settles                |
| Reveal         | Curtain Reveal      | Line     | Lines lift through a fixed baseline at their natural scale          |
| Reveal         | Ink Reveal          | Text     | An irregular ink edge expands as the phrase sharpens                |
| Reveal         | Line Reveal         | Line     | A directional clip opens as a rule draws, then sharp type resolves  |
| Reveal         | Focus Reveal        | Text     | An elliptical lens expands as the phrase sharpens and settles       |
| Reveal         | Split Reveal        | Word     | Words from each half converge toward the center                     |
| Typing         | Typewriter          | Grapheme | Characters step in with punctuation pauses and a traveling caret    |
| Typing         | Character Scramble  | Grapheme | Symbols step through before letters lift into focus                 |
| Typing         | Terminal            | Grapheme | A block cursor advances through stepped character output            |
| Typing         | Rolling Letters     | Grapheme | Letters rotate up from a shallow reel and settle upright            |
| Typing         | Decoder             | Grapheme | Temporary glyphs cycle through each character before resolving      |
| Typing         | Slot Text           | Grapheme | Digit reels tick through each character before it locks in place    |
| Motion         | Wave                | Word     | A vertical pulse travels across words with a quiet return           |
| Motion         | Elastic Reveal      | Text     | The phrase lands with a sampled spring and small lateral recoil     |
| Motion         | Floating Letters    | Grapheme | Letters hover at varied heights and angles, then settle together    |
| Motion         | Magnetic Text       | Word     | Tilted words pull toward center, overshoot slightly, then align     |
| Motion         | Ripple              | Grapheme | A lift and scale pulse passes through the characters                |
| Motion         | Pendulum            | Text     | The phrase swings from an overhead pivot and loses momentum         |
| Motion         | Domino              | Grapheme | Letters tip in a chain, then make a small controlled settle         |
| Distortion     | Chromatic Glitch    | Text     | Tonal channels step out of register and snap back into alignment    |
| Distortion     | Digital Corruption  | Word     | Clipped packet blocks shift in stepped bursts and lock back in      |
| Distortion     | Liquid Warp         | Grapheme | A restrained travelling shear bends and settles each glyph          |
| Distortion     | Stretch             | Text     | The phrase stretches from an edge and softly returns to proportion  |
| Distortion     | Comic Glitch        | Text     | A print shadow jumps off-register and returns in two beats          |
| Distortion     | Signal Interference | Text     | Scan lines roll through the phrase as the signal steadies           |
| Distortion     | Jitter              | Word     | A small registration tremor decays into a stable baseline           |
| Transformation | Word Morph          | Text     | Corresponding graphemes turn through a shallow flip into the phrase |
| Transformation | Letter Flip         | Grapheme | Characters flip through a shallow perspective and land upright      |
| Transformation | Perspective Rotate  | Text     | The phrase turns around a hinge, clears, and settles as one plane   |
| Transformation | Text Scatter        | Grapheme | Characters make a compact burst and gather back to the baseline     |
| Transformation | Letter Assembly     | Grapheme | Characters follow short right-angle paths and lock into alignment   |
| Transformation | Text Compression    | Text     | The phrase folds toward one edge and unfolds with a small recoil    |
| Visual effects | Gradient Flow       | Text     | Broad diagonal tones travel across the letterforms                  |
| Visual effects | Shimmer             | Text     | A narrow reflective highlight glides across the text                |
| Visual effects | Tracking            | Grapheme | Spacing opens with a slight tilt and returns to natural metrics     |
| Visual effects | Spotlight           | Text     | A soft contrast pool crosses the phrase with a brief center linger  |
| Visual effects | Ink Bleed           | Text     | Ink pools at the edges, then dries to a crisp impression            |
| Visual effects | Color Sweep         | Text     | A crisp tonal edge passes over the phrase and resolves              |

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

- Split effects reserve the original text's space. The largest supported inputs are 512 UTF-16 units for grapheme effects and 2048 for word and line effects. A run can use up to 160 fragments and 96,000 UTF-16 units of visual mirrors. Larger inputs and missing browser APIs fall back to static text.
- Word Morph uses per-grapheme flips through 160 graphemes or 512 UTF-16 units. Longer phrases use one phrase-level flip to keep animation setup bounded.
- Common Latin ligatures and selected connected scripts move as groups. Font-specific ligatures, very tight kerning, and italic overhang can still show seams mid-animation. The source text, default spacing, and selection remain intact.
- Gallery previews start on request and pause when outside the viewport or when the tab is hidden. Off-screen requests wait without building visual layers. Closed settings and source disclosures keep their controls out of the DOM.
- Use [the browser suite](architecture.md#collection-validation) to replay the validation against the built export. The phase handoff records the checked environments.
