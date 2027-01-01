# Changelog

## Unreleased

### Phase 7

- Prepared the private `@textmotion/core` and `@textmotion/react` preview packages with typed exports, per-effect entries, shared CSS, and MIT license files.
- Added standalone React and browser JavaScript distributions for all 40 effects from the same sources as the website.
- Added live integration snippets, local package instructions, clipboard actions, and Markdown handoffs to the detail pages and playground.
- Added isolated Vite and Next.js App Router consumers that build and hydrate from packed artifacts and copied files.

### Phase 6

- Added the `/playground/` interactive workspace with a searchable 40-effect picker, curated presets, large preview canvas, dynamic settings panel, and live generated code panel.
- Added eight easing presets (`linear`, `ease-in`, `ease-out`, `ease-in-out`, `smooth`, `spring`, `elastic`, and interactive custom cubic Bézier) with `linear(...)` fallback support and per-effect driver compatibility.
- Added optional segmentation unit overrides (`character`, `word`, `line`, `text`) with dynamic stagger visibility, custom canvas typography/alignment/colors/dimensions (leaving the website light-only), WCAG contrast readout, play/pause/resume/replay/reset, and a fullscreen preview dialog.
- Stabilized `player.tsx` against unrelated re-renders using primitive config signatures and a callback ref so canvas and UI edits never restart active playback.
- Added React/TypeScript, Component source, and Configuration tabs with copy code, copy configuration, and copy for AI agents actions, strictly referencing existing repository paths and real dependencies.
- Added `localStorage` persistence, validated shareable query-parameter URLs (free of private data), reset-to-defaults, and **Open in Playground** links across all 40 animation detail pages.
- Fixed four homepage label-in-name violations by deriving each featured link name from its visible text.
- Added Playground unit tests, static-export assertions, Chromium/WebKit browser checks, `axe-core` audit coverage, and desktop/mobile screenshots.

### Phase 5

- Added the homepage, the searchable public library, and statically generated detail pages for all 40 effects.
- Added a live hero studio, per-card replay, and per-effect previews with editable text and registered basic settings.
- Exposed copyable React examples, effect and player source, and related animations.
- Added public navigation, a mobile menu, and opt-in Pipiu interaction sounds. Library previews play once in view, pause off-screen, and respect reduced motion.
- Added public browser checks and desktop and mobile review screenshots.

### Phase 4

- Expanded the registered collection to 40 original effects in six categories, using the existing browser animation drivers and dependencies.
- Reworked the motion language across all 40 effects with staged reveals, purposeful depth and settling, distinct distortion and transformation beats, and punctuation-aware Typewriter timing.
- Refined typing and transformation identity with traveling Typewriter and Terminal cursors, character-by-character Decoder and Slot Text sequences, a grapheme-level Word Morph flip, and directional Line Reveal clipping.
- Added the internal animation review gallery with search, category filters, shared text, playback, settings, copyable effect source, and owner review status.
- Improved shaping for split text, bounded measurement and mirror creation on long inputs, and deferred playback while gallery previews are outside the viewport.
- Added full-collection browser checks and static-export coverage.

### Phase 3

- Added a typed registry, selectable Unicode text rendering, and independent playback controls for six reference effects.
- Added the static engine review with editable text, per-effect settings, batch playback, and reduced-motion simulation.
- Added segmentation, configuration, static-export, and Chromium review checks.

### Phase 2

- Added an original monochrome Text Motion wordmark, motion mark, and SVG favicon.
- Added Pipiu-informed typography and tokens, shared layout foundations, and accessible shadcn-style primitives.
- Added a static design system review with a multiline preview, keyboard-operable controls, copyable code, and opt-in Pipiu interaction cues.
- Extended export smoke coverage to check the review route, brand assets, and audio files.

### Phase 1

- Audited Pipiu's design system, interaction feedback, and documentation architecture.
- Initialized the private Next.js App Router app with strict TypeScript, Tailwind, Geist, pnpm, and shadcn/ui configuration.
- Added contributor guidance, an owner approval workflow, development checks, and a static-export smoke test.
