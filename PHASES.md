# Development phases

**Current gate** The owner approved Phase 2 and authorized Phase 3 on 2026-12-22. Phase 3 is ready for owner review. Explicit approval is required to start Phase 4.

| Phase                            | Scope                                                                                                | Status           |
| -------------------------------- | ---------------------------------------------------------------------------------------------------- | ---------------- |
| 1. Project Foundation            | Audit Pipiu, establish the technical baseline and project instructions, verify the local scaffold.   | Approved         |
| 2. Brand and Design System       | Create the original wordmark and favicon, tokens, typography, layout primitives, and reusable UI.    | Approved         |
| 3. Animation Engine              | Define registration, configuration, playback, sequencing, and reduced-motion behavior.               | Ready for review |
| 4. Animation Collection          | Build and validate at least 30 original effects across the six categories.                           | Pending          |
| 5. Website and Animation Library | Build the homepage, gallery, search, category navigation, and effect pages.                          | Pending          |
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
