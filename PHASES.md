# Development phases

**Current gate** The owner approved Phase 4 and authorized Phase 5 on 2026-12-22. Phase 5 is ready for owner review. Explicit approval is required to begin Phase 6.

| Phase                            | Scope                                                                                                | Status           |
| -------------------------------- | ---------------------------------------------------------------------------------------------------- | ---------------- |
| 1. Project Foundation            | Audit Pipiu, establish the technical baseline and project instructions, verify the local scaffold.   | Approved         |
| 2. Brand and Design System       | Create the original wordmark and favicon, tokens, typography, layout primitives, and reusable UI.    | Approved         |
| 3. Animation Engine              | Define registration, configuration, playback, sequencing, and reduced-motion behavior.               | Approved         |
| 4. Animation Collection          | Build and validate at least 40 original effects across the six categories.                           | Approved         |
| 5. Website and Animation Library | Build the homepage, gallery, search, category navigation, and effect pages.                          | Ready for review |
| 6. Interactive Playground        | Add editable text, timing and easing controls, replay, reset, and generated code.                    | Pending          |
| 7. Developer Integration         | Establish standalone component distribution, installation flows, and package architecture.           | Pending          |
| 8. Documentation                 | Ship examples, Markdown exports, AI handoff, and public `agents.md` guidance.                        | Pending          |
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
