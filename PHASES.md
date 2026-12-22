# Development phases

**Current gate** Phase 1 is ready for owner review. Explicit approval is required to start Phase 2.

| Phase                            | Scope                                                                                                | Status           |
| -------------------------------- | ---------------------------------------------------------------------------------------------------- | ---------------- |
| 1. Project Foundation            | Audit Pipiu, establish the technical baseline and project instructions, verify the local scaffold.   | Ready for review |
| 2. Brand and Design System       | Create the original wordmark and favicon, tokens, typography, layout primitives, and reusable UI.    | Pending          |
| 3. Animation Engine              | Define registration, configuration, playback, sequencing, and reduced-motion behavior.               | Pending          |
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
