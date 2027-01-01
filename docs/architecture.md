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

`src/lib/animation/effects/` contains the original six reference effects and the Phase 4 collection. A definition supplies a stable ID, category, text unit, lifecycle modes, supported controls, defaults, sample text, source paths, and effect-specific dependencies. It also supplies a driver that receives visual layers and returns browser animation handles. `registry.ts` binds each definition to its React component. Adding an effect takes a definition and an entry in `definitions.ts`. The engine imports neither app components nor audio.

`player.tsx` renders the full text and an empty visual layer on the server and on the first client render. At playback, `layers.ts` uses `Intl.Segmenter` for graphemes and words and browser text ranges for the rendered lines, including automatic wraps. The visual layers clip copies of the browser-shaped text, so their geometry follows the same wrapping, font, and bidirectional ordering as the selectable original. Layers are hidden from assistive technology. Selecting the source shows the original while the selection is active. Resizing or loading a new font rebuilds active layers at the current playback time.

`playback.ts` owns each preview’s animation handles, cancellation, triggers, and lifecycle. Edits cancel the previous run. Replay starts again with the current text and settings. The core reset returns to readable text, and the review’s reset also restores its example and settings. On-view runs once per configuration after the source enters the viewport. On activation runs from an explicit pointer or keyboard action. Continuous effects and loops pause outside the viewport or when the document is hidden. A user pause persists through visibility changes. Reduced-motion preferences cancel playback and display the original text. The internal page can simulate that behavior.

### Phase 3 reference drivers and controls

Every effect supports duration, delay, speed, direction, repeat, loop, and trigger. Effect-specific controls are declared with each definition. Duration, delay, and stagger use milliseconds. The review supports 100–3000 ms duration, 0–2000 ms delay, 0–200 ms stagger, 0.25–3× speed, 0–8 repeats, and 0–200% intensity where available. Speed multiplies playback rate, and repeat counts additional cycles. Turning on loop takes precedence over repeat. For split effects, reverse changes the order of the layers. For Soft Reveal and Elastic Reveal, reverse changes the vertical direction.

| Effect             | Text unit      | Playback                                                         | Additional controls                 |
| ------------------ | -------------- | ---------------------------------------------------------------- | ----------------------------------- |
| Soft Reveal        | Whole text     | Web Animations API                                               | Easing, intensity, entrance or exit |
| Blur Reveal        | Rendered lines | Web Animations API                                               | Stagger, easing, intensity          |
| Typewriter         | Graphemes      | Stepped Web Animations API keyframes                             | Stagger                             |
| Wave               | Words          | CSS keyframes                                                    | Stagger, easing, intensity          |
| Character Scramble | Graphemes      | Discrete Web Animations API keyframes with deterministic symbols | Stagger, intensity                  |
| Elastic Reveal     | Whole text     | Motion spring sampled into Web Animations API keyframes          | Intensity                           |

The Web Animations API sequences repeat after the staggered group completes. Typewriter can supply per-grapheme start offsets so punctuation gets a deliberate pause while replay, direction, and cycle timing stay under the shared driver. Wave uses independent, phase-shifted CSS cycles. Motion supplies the spring samples at setup, so Elastic Reveal has no JavaScript work per frame. [Motion spring documentation](https://motion.dev/docs/spring)

The engine’s current splitting budgets and shaping limits are documented with the [collection](animation-collection.md#limits-and-checks).

### Engine validation

`pnpm test` covers Unicode offsets, numeric configuration bounds, and the static export. The optional browser suite uses Playwright with Chromium and serves build files through request interception. Run it after `pnpm build` in an environment with Playwright and its Chromium engine available.

```sh
node tests/browser/engine.mjs
```

Set `TEXTMOTION_PLAYWRIGHT` to a Playwright module path and `TEXTMOTION_CHROMIUM` to a Chromium executable path when using an existing installation. Set `TEXTMOTION_SCREENSHOTS` to write review captures.

## Phase 4 animation collection

`definitions.ts` owns the ordered catalogue of effect definitions. The React registry binds each one to the shared player. The gallery uses the same definitions to build its card order, categories, search, settings, and source previews. The server reads source paths at build time so each disclosure matches the implementation. The exported gallery contains readable examples and mounts settings and code only on demand.

New effects use Web Animations API sequences, including effects with layered cursors, decoys, or cropped mirrors. The native driver owns timing and cancellation for those layers. The six original specimens remain available at `/engine-review/` to exercise the native, sampled spring, and CSS drivers.

Character runs keep common Latin ligatures and selected cursive scripts together. Adjacent overlapping range boxes are merged and fragment clips leave room for exterior ink where there is a gap. The original text still determines space, shaping, and bidi order. A fragment and copied-text budget bounds setup work, and lengthy word and line paragraphs can use a larger input budget than grapheme effects.

Gallery players opt into `suspendWhenHidden` for finite and repeating effects. Hidden requests wait until the source enters the viewport before creating layers. Active animations pause at their current time off-screen or when the document is hidden. Filtering a card out disposes its player and any pending work.

### Collection validation

Build and smoke-test the static export with `pnpm build` and `pnpm test`. The Playwright suite verifies all 40 effects, source disclosure, filtering, Unicode and multiline input, reduced motion, concurrent playback, and 320px, 390px, and 1440px layouts.

```sh
TEXTMOTION_BROWSERS=chromium,firefox,webkit node tests/browser/collection.mjs
```

The suite defaults to Chromium. As with the engine suite, `TEXTMOTION_PLAYWRIGHT` selects an existing Playwright module, `TEXTMOTION_CHROMIUM` can select Chrome, and `TEXTMOTION_SCREENSHOTS` enables gallery captures in Chromium. Both suites serve the export through Playwright routing.

## Phase 5 public website

The public route group serves `/`, `/animations/`, and `/animations/[slug]/`. The homepage and detail pages use Pipiu’s 640px container. The library uses its 960px container to fit three cards per row. The server renders route content and metadata. The client handles navigation state, filtering, preview settings, and sound. The earlier review routes remain independently available.

`animationDefinitions` supplies static route parameters, metadata, category links, source paths, and related effects. Client previews bind those same definitions through `animationRegistry`. Detail controls reuse the review’s settings and expose the supported subset of duration, stagger, intensity, and starting text. Detail examples target the local React project. The build reads the effect, shared React player, and any registered effect stylesheet directly from disk.

Library cards render readable text in the exported HTML. Search matches names, categories, and descriptions. Category fragments such as `/animations/#typing` support direct links and browser history without generating extra routes. Only the hero and currently visible library cards autoplay once per mount. All previews use the existing visibility suspension and reduced-motion checks, and cards defer prefetching detail pages.

Sound starts muted on a full load. The preference is retained across navigation within the public layout. The interaction handler plays the existing licensed Pipiu WAV cues after user activation, and muting stops the current cue. The GitHub destination uses the verified project repository, and unfinished routes are omitted from the public navigation.

### Public site validation

Run `pnpm build` and `pnpm test` to check the export. The optional browser suite uses Playwright and the generated files in `out/`.

```sh
node tests/browser/public-site.mjs
```

`TEXTMOTION_PLAYWRIGHT` and `TEXTMOTION_CHROMIUM` select existing installations. Use `TEXTMOTION_BROWSERS=chromium,webkit` for both browsers, `TEXTMOTION_SCREENSHOTS` for the six Chromium captures, and `TEXTMOTION_AXE` to point to an axe-core script for the Chromium accessibility audit.

## Phase 6 interactive playground

The public `/playground/` route renders a Server Component shell around `PlaygroundWorkspace` in the shared 1200px container. The route and its integration assets support Next.js static export (`output: "export"`).

- **Engine enhancements.** `src/lib/animation/config.ts` expands easing presets to `linear`, `ease-in`, `ease-out`, `ease-in-out`, `smooth`, `spring`, `elastic`, and `custom` cubic Bézier (`normalizeBezier`, `formatCubicBezier`, `resolveEasing`). `spring` and `elastic` emit CSS `linear(...)` curves with `cubic-bezier(...)` fallbacks when `CSS.supports("animation-timing-function", "linear(0, 1)")` is unavailable. `src/lib/animation/native.ts` and `src/lib/animation/effects/wave.ts` both consume `resolveEasing`. `src/lib/animation/units.ts` defines compatible segmentation units per effect ID, honored by `playback.ts`. `src/lib/animation/player.tsx` stabilizes `onStatus` via ref and tracks playback dependencies with a primitive config signature so unrelated canvas or UI re-renders never restart active animations.
- **Registry-driven controls and presets.** `getEffectiveProperties()` in `src/lib/playground.ts` exposes only controls that affect the active animation and segmentation unit (hiding `stagger` for whole-text runs, hiding `easing` for drivers with fixed/sampled timing, and showing `unit` only when more than one segmentation unit is compatible). `src/lib/animation/presets.ts` holds curated presets for all 40 effects, validated by unit tests.
- **Hydration, persistence, and sharing.** `PlaygroundWorkspace` uses `useSyncExternalStore` on `popstate` so SSR and initial hydration always render deterministic default markup before restoring state on the client. Validated query-string parameters (`?animation=...`) take precedence over `localStorage` (`textmotion.playground.v1`); unknown IDs, out-of-range numbers, invalid colors, and unsupported properties are stripped or clamped with a non-blocking status notice. Shared URLs contain only explicit animation and canvas parameters—no sound state or private data.
- **Live code generation and detail integration.** `generateReactExample`, `generateConfigJson`, and `generateAgentPrompt` derive output from the registry, active configuration, canvas styling, and generated standalone files. Detail pages (`/animations/[slug]/`) link into `/playground/?...` via `buildPlaygroundUrl` inside `PreviewStudio`, carrying the current text and non-default supported settings.

### Playground validation

Run `pnpm format:check && pnpm lint && pnpm typecheck && pnpm build && pnpm test`, then run the browser suite against `out/`:

```sh
node tests/browser/playground.mjs
```

`TEXTMOTION_PLAYWRIGHT`, `TEXTMOTION_CHROMIUM`, `TEXTMOTION_BROWSERS`, `TEXTMOTION_SCREENSHOTS`, and `TEXTMOTION_AXE` match the public-site suite configuration.

## Phase 7 developer integration

The pnpm workspace keeps the website private at the root. Core owns the browser mounting API, configuration and Unicode helpers, and the effect entry points. React wraps Core’s per-effect mounting API with the same server-safe component factory used by the site. The build generates standalone modules, public declarations, and CSS from the registered effects and shared types. In the browser, the integration panel requests just the selected effect’s local source files. [Distribution architecture and validation](distribution.md)

The detail and playground integration panels expose copyable usage, configuration, components, Markdown handoffs, and local archive instructions. The Phase 8 documentation site, public agent guidance, and provider-specific handoffs remain gated on owner approval.
