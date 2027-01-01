# Working on Text Motion

- Read `PHASES.md`, `README.md`, and the relevant files in `docs/` before editing. Check for existing work and preserve it.
- Work in the phase the owner explicitly approved. At the end, summarize the work, list changed files, report validation and open issues, explain decisions, and stop for review. Record approval in `PHASES.md` before starting the next phase.
- Treat `/Users/user/pipiu` as read-only. Use its typography, spacing, proportions, and interaction conventions as the primary reference. Create original brand assets, layouts, and animations. Use Verse Text as a product reference for preview and integration workflows.
- Keep the experience monochrome and light-only. Use Geist 16px at weight 500 with 24px line height for body text and weight 600 for emphasis. Prefer shared shadcn/ui primitives once available. Preserve keyboard behavior, visible focus, accessible names, and responsive layouts.
- Keep strict TypeScript and render routes on the server by default. Keep browser reads and effects within client boundaries and use deterministic initial markup. Keep reusable animations independent of site components and Pipiu audio.
- Register effects under `src/lib/animation/effects/` with stable IDs, source paths, dependencies, and only the controls they implement. Keep supported segmentation units in `src/lib/animation/units.ts`, curated presets in `src/lib/animation/presets.ts`, and playground state and URLs in `src/lib/playground.ts`. Generate integration output in `src/lib/integration.ts` and package or standalone builds in `scripts/build-distribution.mjs`. Exercise new drivers in `/engine-review/` and verify playground compatibility in `/playground/`.
- Preserve Unicode grapheme clusters and line breaks. Respect `prefers-reduced-motion`, avoid animation-driven layout shifts, and cancel pending playback work. Keep `player.tsx` stable against unrelated re-renders and preserve deterministic SSR markup before reading URL parameters or `localStorage`. Play optional Pipiu cues only after a user gesture, with mute controls and visible feedback.
- Keep the core experience usable without accounts, databases, or external APIs. Use real metadata and verified links. Obtain owner approval before publishing, pushing to a remote, or deploying.
- Keep `@textmotion/core` framework-independent and `@textmotion/react` client-bounded. Derive per-effect exports and supported options from the same definitions as the previews. Verify packed changes with `pnpm test:integration` and show local archive commands until publication.
- Use the pinned pnpm version. Run format, lint, typecheck, build, and the export smoke test before review. Update the changelog and relevant docs when behavior or architecture changes.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
