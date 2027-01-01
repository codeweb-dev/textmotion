# Development phases

**Current gate** The owner authorized Phase 7 on 2026-12-22, conditional on resolving and retesting the Phase 6 homepage labels. That condition passed and Phase 6 is approved. Phase 7 is ready for owner review. The owner also requested a Phase 4 motion quality pass, now ready for review. Explicit approval is required to begin Phase 8.

| Phase                            | Scope                                                                                                | Status           |
| -------------------------------- | ---------------------------------------------------------------------------------------------------- | ---------------- |
| 1. Project Foundation            | Audit Pipiu, establish the technical baseline and project instructions, verify the local scaffold.   | Approved         |
| 2. Brand and Design System       | Create the original wordmark and favicon, tokens, typography, layout primitives, and reusable UI.    | Approved         |
| 3. Animation Engine              | Define registration, configuration, playback, sequencing, and reduced-motion behavior.               | Approved         |
| 4. Animation Collection          | Build and validate at least 40 original effects across the six categories.                           | Approved         |
| 5. Website and Animation Library | Build the homepage, gallery, search, category navigation, and effect pages.                          | Approved         |
| 6. Interactive Playground        | Add editable text, timing and easing controls, replay, reset, and generated code.                    | Approved         |
| 7. Developer Integration         | Establish standalone component distribution, installation flows, and package architecture.           | Ready for review |
| 8. Documentation                 | Ship the documentation site, extended examples, and public `agents.md` guidance.                     | Pending          |
| 9. Quality Assurance             | Check accessibility, responsiveness, browser support, performance, hydration, and production builds. | Pending          |
| 10. Launch Preparation           | Prepare SEO, sitemap, robots.txt, social assets, GitHub, licensing, deployment, and publishing.      | Pending          |

Each review includes the work completed, files changed, checks and unresolved issues, and architectural or design decisions. Record the owner's explicit approval before beginning the next phase. Publishing and deployment require owner approval.

## Phase 1 review

The [Pipiu audit](docs/design-system.md) and [architecture](docs/architecture.md) describe the reference patterns and the foundation's design decisions. A clean frozen install from the local cache, formatting, lint, type checking, the webpack production build, and the static-export smoke test passed. The export includes both font files and their license.

Workspace permissions prevented writing `.git` and opening a local development port. The live Verse Text reference was unreachable, so the audit leaves its interface details unverified.

## Phase 2 review

Open `/design-system/` from the local app. The [design system reference](docs/design-system.md) covers the brand assets, tokens, primitives, and opt-in sound cues.

- Screenshots for [desktop](docs/review/desktop.png), [mobile](docs/review/mobile.png), and the [code tab](docs/review/code.png).
- Pinned pnpm frozen offline install, format check, lint, type check, webpack production build, and export smoke tests passed.
- Chromium checks covered 1440px, 390px, and 320px layouts, computed typography, keyboard navigation and focus restoration, tab and select behavior, clipboard copy, Unicode and multiline preview text, reduced motion, and sound opt-in and mute.
- Audible playback on physical devices and screen-reader testing remain open. The live Verse Text page could not be verified.

## Phase 3 review

Open `/engine-review/` from the local app to play Soft Reveal, Blur Reveal, Typewriter, Wave, Character Scramble, and Elastic Reveal. The [architecture](docs/architecture.md#phase-3-animation-engine) documents the registry, controls, text rendering, and playback drivers.

- Screenshots for [desktop](docs/review/engine/desktop.png), [mobile](docs/review/engine/mobile.png), and [mobile settings](docs/review/engine/settings.png).
- Pinned pnpm frozen offline install, format check, lint, type check, webpack production build, and all six Node tests passed.
- Chromium covered independent and simultaneous playback, entrance and exit, trigger and settings updates, reset and unmount cleanup, native text selection, keyboard focus, Unicode and multiline text, wrapped visual lines, continuous visibility suspension, and reduced motion. The static export had readable previews with JavaScript disabled and no page errors at 320px, 390px, and 1440px.
- Split effects show static text above the documented preview limits. Glyph seams can appear during some split effects. Safari, Firefox, physical devices, and screen readers remain unverified.

## Phase 4 review

Open `/animation-review/` from the local app. The [inventory and reuse guide](docs/animation-collection.md) covers all 40 effects, their motion, and their supported text units. Gallery cards include category filtering, search, shared text, playback, settings, source, and the owner review status.

- Screenshots for [desktop](docs/review/collection/desktop.png), [mobile](docs/review/collection/mobile.png), [effects mid-playback](docs/review/collection/motion.png), and [settings and source](docs/review/collection/settings-and-source.png).
- Pinned pnpm 12.29.0 passed formatting, lint, strict type checking, the webpack production build, and seven Node tests, including the static-export checks.
- Chrome 159 and Playwright WebKit 27.2 passed individual replay and cleanup for all 40 effects, concurrent playback, timing and direction controls, Unicode and multiline layout, off-screen suspension, reduced motion, and responsive layouts at 320px, 390px, and 1440px. Chrome also passed the six-effect engine regression suite. All 40 effects were visually inspected at three points in their playback.
- Installed Safari 27.4 passed a UI smoke test for the loaded collection, category filtering, multiline Unicode replay, and the source disclosure. Safari WebDriver requires a local setting for full automation. The installed Playwright Firefox build failed to launch with a temporary profile.
- Common ligatures and selected joined scripts move in groups. Font-specific seams can still appear during split motion, and long split inputs fall back to static text. The [architecture](docs/architecture.md#phase-4-animation-collection) records the measurement and visibility decisions. Physical devices and screen readers remain unverified.

### Files changed in Phase 4

- `src/app/animation-review/{page,gallery}.tsx`, `src/app/page.tsx`, `src/app/engine-review/specimens.tsx`, and `src/components/animation-settings.tsx`
- `src/lib/animation/{definitions,registry,config,layers,playback}.ts`, `src/lib/animation/player.tsx`, and `src/lib/animation/animation.css`
- `src/lib/animation/effects/` contains 34 new effect modules and their shared sequence helper. Character Scramble and Elastic Reveal use the requested categories.
- `tests/browser/collection.mjs`, `tests/static-export.test.mjs`, and the four captures in `docs/review/collection/`
- `README.md`, `CHANGELOG.md`, `PHASES.md`, and `docs/{animation-collection,architecture,design-system}.md`

### Phase 4 motion quality pass

The owner requested a full motion pass over the existing collection. All 40 effects now use more deliberate, category-specific timing and movement: staged focus and mask reveals, controlled overshoot and settling, restrained depth, shaped distortion beats, and distinct whole-phrase and fragment motion. Typewriter pauses after punctuation through per-grapheme start offsets in the shared driver; other effects retain their configured stagger schedule. The collection inventory and architecture guide describe the updated motion.

- Pinned pnpm 12.29.0 passed `format:check`, `lint`, `typecheck`, `build` (49 static routes), `test` (15 tests), and `test:integration` (packed Vite and Next.js consumers; all 40 standalone effects played with copied CSS).
- Chromium 160 passed the collection browser suite for all 40 effects, Unicode and layout, replay and cleanup, reduced motion, off-screen suspension, and 320px, 390px, and 1440px layouts.
- Existing open checks remain: Safari, Firefox, physical devices, and screen readers.
- Changed files: the 40 effect modules under `src/lib/animation/effects/` including `wave.css`; `src/lib/animation/native.ts`; `tests/playground.test.mjs`; `tests/browser/collection.mjs`; `docs/animation-collection.md`; `docs/architecture.md`; `CHANGELOG.md`; and `PHASES.md`.
- Status: ready for owner review. Phase 8 remains gated on explicit owner approval.

### Phase 4 effect-specific follow-up

- Added the requested identifying behavior that was missing from Typewriter, Terminal, Decoder, Slot Text, Word Morph, and Line Reveal: traveling typing cursors, per-grapheme symbol and reel sequences, character flips, and directional clipping.
- Chromium 160 passed the all-40 collection browser suite, including replay, Unicode, multiline text, layout preservation, reduced motion, and the new assertions for cursor, decoder, slot, morph, and line clipping behavior. The 49-route static build and all 15 Node tests passed.
- Chromium 160 also passed the six-effect engine regression and the playground regression across all 40 effects.
- Local `pnpm` 12.29.0 startup was blocked because its registry signature could not be verified. Formatting, lint, type checking, build, and Node tests ran with the already installed project binaries. Packed consumer integration remains unverified in this environment.
- Changed files: `src/lib/animation/effects/{sequence,typewriter,terminal,decoder,slot-text,word-morph,line-reveal}.ts`, `tests/browser/{collection,engine}.mjs`, `docs/animation-collection.md`, `CHANGELOG.md`, and `PHASES.md`.
- Status: ready for owner review.

## Phase 5 review

Open `/` for the homepage, `/animations/` for the full library, or `/animations/blur-reveal/` for an example detail page. The public site applies the compact typography, navigation, and surfaces reviewed in the local Pipiu project and on the live site. The animation definitions supply the 40 pages, the previews, and the build-time source. [Public site architecture](docs/architecture.md#phase-5-public-website)

| Page        | Desktop at 1440px                                  | Mobile at 390px                                  |
| ----------- | -------------------------------------------------- | ------------------------------------------------ |
| Homepage    | [Desktop](docs/review/website/home-desktop.png)    | [Mobile](docs/review/website/home-mobile.png)    |
| Library     | [Desktop](docs/review/website/library-desktop.png) | [Mobile](docs/review/website/library-mobile.png) |
| Blur Reveal | [Desktop](docs/review/website/detail-desktop.png)  | [Mobile](docs/review/website/detail-mobile.png)  |

- pnpm 12.29.0 passed formatting, lint, strict type checking, the production build, and eight Node tests. The production build statically exports the homepage, library, and 40 detail pages.
- Chrome 159 and Playwright WebKit 27.2 covered all 40 library and detail replays, category filters, search, text editing, settings, navigation, focus, off-screen suspension, reduced motion, and responsive layouts. Chromium verified clipboard contents and passed axe-core on all three page types at 1440px and 390px. The browser checks also exercised 320px layouts and the readable export without JavaScript.
- The engine and collection browser regressions passed. Physical-device audio, screen readers, and Firefox remain open. Component distribution and project licensing follow the later phase plan.

### Files changed in Phase 5

- `src/app/page.tsx` moved to `src/app/(public)/page.tsx`. Added `src/app/(public)/layout.tsx`, `animations/{page,gallery}.tsx`, and `animations/[slug]/{page,preview-studio}.tsx` within the public route group.
- `src/components/site/{header,home-previews,preview,sound}.tsx`, `src/lib/site.ts`, and `src/app/design-system/specimens.tsx`
- `tests/static-export.test.mjs`, `tests/browser/public-site.mjs`, and the six captures in `docs/review/website/`
- `PHASES.md`, `CHANGELOG.md`, `README.md`, and `docs/{architecture,design-system}.md`

## Phase 6 review

Open `/playground/` to explore, customize, share, and export any of the 40 registered animations, or click **Open in Playground** on any `/animations/[slug]/` detail page to carry its text and supported settings into the workspace. [Playground architecture](docs/architecture.md#phase-6-interactive-playground)

| State              | Capture                                                                   |
| ------------------ | ------------------------------------------------------------------------- |
| Desktop at 1440px  | [Desktop](docs/review/playground/playground-main-desktop.png)             |
| Dark canvas & JSON | [Canvas and config](docs/review/playground/playground-canvas-desktop.png) |
| Mobile at 390px    | [Mobile](docs/review/playground/playground-main-mobile.png)               |

- pnpm 12.29.0 passed formatting, lint (`--max-warnings 0`), strict type checking, the webpack production build (49 static routes), and 14 Node tests covering easing normalization, all 40 curated preset sets, URL round-trip/validation, color sanitization, contrast ratio, code/config/AI-prompt generation, and static-export integrity.
- Chrome 159 and Playwright WebKit 27.2 passed `tests/browser/playground.mjs` across all 40 animations: picker search/category filtering, dynamic registry-driven controls, easing presets and custom cubic Bézier editing, segmentation switching (and hiding stagger on whole text), canvas customization without interrupting active playback, play/pause/resume/replay/reset, fullscreen dialog and Escape restoration, clipboard copy (configuration JSON and AI-agent prompt), presets, `localStorage` persistence, invalid-URL warnings and fallback, detail-page handoff, mobile responsiveness (390px and 320px), and reduced motion. Chromium passed `axe-core` WCAG 2.2 AA with zero violations at 1440px (Animation and Canvas tabs) and 390px.
- Regressions passed on Chrome 159 and Playwright WebKit 27.2 for `tests/browser/public-site.mjs`, `tests/browser/collection.mjs`, and Chrome 159 for `tests/browser/engine.mjs`.
- Phase 6 approval check passed on 2026-12-22. Removed the title-only name override on shared preview links so their names include the visible text. All four featured links passed direct accessible-name assertions. Chromium and axe-core 4.11.1 reported zero WCAG A/AA violations on the homepage, library, and detail page at 1440px and 390px. The audit uses reduced motion to measure stable text contrast, and the same suite exercises replay with motion enabled. Physical-device audio, screen readers, Firefox, and Safari WebDriver remain open. Monochrome gray-channel effects (`gradient-flow`, `shimmer`, `spotlight`, `color-sweep`, `chromatic-glitch`, `comic-glitch`) retain their neutral gray tones when custom canvas colors are applied.

### Files changed in Phase 6

- Engine: `src/lib/animation/{config,native,playback,player.tsx,presets,units}.ts`, `src/lib/animation/effects/wave.ts`
- Playground & shared helpers: `src/lib/playground.ts`, `src/components/playground/{animation-picker,bezier-editor,playground-workspace}.tsx`, `src/app/(public)/playground/page.tsx`
- Shared UI & integration: `src/components/site/preview.tsx`, `src/components/animation-settings.tsx`, `src/components/ui/copy-button.tsx`, `src/components/site/header.tsx`, `src/app/(public)/layout.tsx`, `src/app/(public)/animations/[slug]/preview-studio.tsx`
- Tests & captures: `tests/{engine.test,playground.test,static-export.test}.mjs`, `tests/browser/{playground,public-site}.mjs`, and `docs/review/playground/*.png`
- Documentation: `PHASES.md`, `CHANGELOG.md`, `AGENTS.md`, `README.md`, and `docs/{architecture,design-system}.md`

## Phase 7 review

Integration is available on all 40 detail pages and in the playground. The copied React and plain JavaScript modules run independently of the website. Both packages use the same registered effects and browser playback engine. The per-effect imports support targeted bundling, and the root APIs support runtime effect selection. The [distribution guide](docs/distribution.md) records the Pipiu review, public APIs, local install commands, and package boundaries.

| Local archive at version 0.1.0 | Files | Compressed bytes | Contents                                                                                        |
| ------------------------------ | ----: | ---------------: | ----------------------------------------------------------------------------------------------- |
| `textmotion-core-0.1.0.tgz`    |   131 |           48,624 | ESM root and 40 effect entries, CommonJS root, declarations, CSS, manifest, README, MIT license |
| `textmotion-react-0.1.0.tgz`   |   128 |            9,886 | Client-marked ESM root and 40 effect entries, declarations, CSS, manifest, README, MIT license  |

- pnpm 12.29.0 passed frozen offline installation, formatting, lint, strict type checks, package builds and packing, the 49-route website production build, and all 14 Node tests, including the static-export smoke test.
- Isolated Vite 8.4.2 and Next.js 16.5.1 App Router projects installed the archives. Both passed strict TypeScript checks, production builds, SSR, and Chromium hydration with the package and a copied React component. Next.js rendered on demand through its production server. TypeScript completion checks verified effect-specific options. Node exercised the CommonJS core root and server-rendered all 40 copied and packaged React effects. Chromium played all 40 standalone browser modules with their copied CSS. An esbuild consumer confirmed single-effect imports omit the root registry.
- Chromium and Playwright WebKit passed public-page, collection, and playground regressions. The Chromium engine suite also passed. Axe-core passed the public pages and playground, and Chromium verified clipboard actions and the Markdown handoff.
- Both requested npm names returned 404. Scope ownership remains to be confirmed before release. The packages are private previews under MIT, and local installs were exercised with pnpm. npm, Yarn, and Bun archive commands are documented. Vite reports client-directive bundling notices and its client and SSR builds pass. React 19 is the tested peer version.

### Files changed in Phase 7

- Workspace and distribution build in `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `scripts/build-distribution.mjs`, and each package’s manifest, README, and license under `packages/`. Generated output is ignored through `.gitignore`, `.prettierignore`, `eslint.config.mjs`, and `tsconfig.json`.
- Engine and integration sources in `src/lib/animation/{config,mount,options,playback,public-types,types}.ts`, `src/lib/animation/{player,react-api}.tsx`, `src/lib/{integration,playground}.ts`, `src/components/{integration,playground/playground-workspace,ui/copy-button}.tsx`, and the public animation detail and playground routes.
- Verification in `tests/integration/`, `tests/browser/{public-site,playground}.mjs`, and `tests/{playground.test,static-export.test}.mjs`.
- Documentation in `PHASES.md`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, and `docs/{architecture,animation-collection,distribution}.md`.
