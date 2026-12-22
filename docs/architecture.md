# Architecture

## Phase 1 foundation

Text Motion starts as one private Next.js App Router application with React, strict TypeScript, Tailwind CSS v4, self-hosted Geist, and a pinned pnpm version. Phase 1 includes a static entry page, a shadcn/ui CLI configuration for neutral CSS-variable theming, and lint, type, format, and production build checks. The site uses static export and can be served from a static host. The foundation needs no credentials or runtime services.

`src/app` owns route composition and metadata. Keep layouts and route content as Server Components by default. A route can pass serializable configuration into a small Client Component for browser-only state or effects. `src/components/ui` contains the source-owned shadcn-style primitives introduced in Phase 2. The site can use local modules until there is a public package to extract.

The unmodified variable fonts in `src/app/fonts/` come from Vercel's `geist@1.10.0` release. Next.js serves them locally, and `public/geist-OFL.txt` carries the font license into the static export. [Geist font project](https://github.com/vercel/geist-font)

The production build uses Next.js's bundled webpack. It completed the static export in the Phase 1 environment, where the default Turbopack build stalled during compilation.

## Phase 2 design system

The server renders `/design-system/`, its metadata, and the design references. The route renders a client component for demonstrations that need browser state. Radix owns composite keyboard and focus behavior. Layout components are shared in `src/components/layout.tsx`, and the semantic tokens live in `src/app/globals.css`.

The review animation is a local CSS specimen. Replay replaces the text element so the browser cancels the previous run. The design system's preview container stays independent of timing, segmentation, audio, and any future animation registry. The browser reads the clipboard and plays optional cues only inside client components.

## Patterns carried forward from Pipiu

| Pipiu source                                                    | Text Motion decision                                                                                                                                 |
| --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/web/next.config.ts`, `app/layout.tsx`                     | Keep a static Next.js output, a semantic root layout, and narrow client boundaries.                                                                  |
| `packages/core` and framework adapters                          | Keep reusable effects independent of Next.js, site tokens, gallery components, and audio. Add distribution boundaries when there are real consumers. |
| `packages/ui/src/tokens/` and `components/ui/`                  | Keep semantic values and shared component behavior in one place. Introduce generation when another format needs the same data.                       |
| `apps/web/lib/docs/` and `scripts/prepare.ts`                   | Derive navigation, search, source examples, and deterministic Markdown exports from the same records.                                                |
| `apps/web/components/providers.tsx` and `hooks/use-ui-sound.ts` | Initialize audio after an explicit gesture. Keep preferences and interaction cues inside the website.                                                |

## Phase 3 animation engine

`src/lib/animation/effects/` contains the six reference effects. A definition supplies a stable ID, category, text unit, lifecycle modes, supported controls, defaults, sample text, source paths, and effect-specific dependencies. It also supplies a driver that receives visual layers and returns browser animation handles. `registry.ts` binds each definition to its React component. Adding an effect takes a definition and a registry entry. The engine imports neither app components nor audio.

`player.tsx` renders the full text and an empty visual layer on the server and on the first client render. At playback, `layers.ts` uses `Intl.Segmenter` for graphemes and words and browser text ranges for the rendered lines, including automatic wraps. The visual layers clip copies of the browser-shaped text, so their geometry follows the same wrapping, font, and bidirectional ordering as the selectable original. Layers are hidden from assistive technology. Selecting the source shows the original while the selection is active. Resizing or loading a new font rebuilds active layers at the current playback time.

`playback.ts` owns each preview’s animation handles, cancellation, triggers, and lifecycle. Edits cancel the previous run. Replay starts again with the current text and settings. The core reset returns to readable text, and the review’s reset also restores its example and settings. On-view runs once per configuration after the source enters the viewport. On activation runs from an explicit pointer or keyboard action. Continuous effects and loops pause outside the viewport or when the document is hidden. A user pause persists through visibility changes. Reduced-motion preferences cancel playback and display the original text. The internal page can simulate that behavior.

### Drivers and controls

Every effect supports duration, delay, speed, direction, repeat, loop, and trigger. Duration, delay, and stagger use milliseconds. The review supports 100–3000 ms duration, 0–2000 ms delay, 0–200 ms stagger, 0.25–3× speed, 0–8 repeats, and 0–200% intensity where available. Speed multiplies playback rate, and repeat counts additional cycles. Turning on loop takes precedence over repeat. For split effects, reverse changes the order of the layers. For Soft Reveal and Elastic Reveal, reverse changes the vertical direction.

| Effect             | Text unit      | Playback                                                         | Additional controls                 |
| ------------------ | -------------- | ---------------------------------------------------------------- | ----------------------------------- |
| Soft Reveal        | Whole text     | Web Animations API                                               | Easing, intensity, entrance or exit |
| Blur Reveal        | Rendered lines | Web Animations API                                               | Stagger, easing, intensity          |
| Typewriter         | Graphemes      | Stepped Web Animations API keyframes                             | Stagger                             |
| Wave               | Words          | CSS keyframes                                                    | Stagger, easing, intensity          |
| Character Scramble | Graphemes      | Discrete Web Animations API keyframes with deterministic symbols | Stagger, intensity                  |
| Elastic Reveal     | Whole text     | Motion spring sampled into Web Animations API keyframes          | Intensity                           |

The Web Animations API sequences repeat after the staggered group completes. Wave uses independent, phase-shifted CSS cycles. Motion supplies the spring samples at setup, so Elastic Reveal has no JavaScript work per frame. [Motion spring documentation](https://motion.dev/docs/spring)

Short previews use a bounded number of visual layers. Split effects show static text above 512 UTF-16 units or 160 measured visual fragments. Grapheme and word effects also stay static when `Intl.Segmenter` is unavailable. Intermediate clipped glyphs can show seams at tight ligatures or italic overhangs. The original remains readable and selectable.

### Engine validation

`pnpm test` covers Unicode offsets, numeric configuration bounds, and the static export. The optional browser suite uses Playwright with Chromium and serves build files through request interception. Run it after `pnpm build` in an environment with Playwright and its Chromium engine available.

```sh
node tests/browser/engine.mjs
```

Set `TEXTMOTION_PLAYWRIGHT` to a Playwright module path and `TEXTMOTION_CHROMIUM` to a Chromium executable path when using an existing installation. Set `TEXTMOTION_SCREENSHOTS` to write review captures.

## Later phase boundaries

- **Animation catalog.** Grow the collection across Reveal, Typing, Motion, Distortion, Transformation, and Visual effects. Keep browser playback out of search and documentation data.
- **Site and playground.** Pre-render searchable catalog content, documentation, and individual effect routes. Keep live filtering, preview controls, and clipboard state in client islands. Store editable preview state in memory unless a product requirement calls for persistence. The animation library remains usable without audio or third-party services.
- **Distribution and docs.** Make preview imports and downloadable source share the same effect implementation. Verify each distributed example in a consumer project, document only dependencies it actually uses, and derive installation snippets and Markdown from shared inputs. Verify provider links and keep a copyable fallback for AI handoff. Use `public/agents.md` for integration guidance once the public API exists. Root `AGENTS.md` is for contributors.

Phase 2 adds Lucide for interface icons and local Pipiu cue exports for optional interaction feedback. Package naming, licensing, publishing, and deployment belong to the later integration and launch phases.
