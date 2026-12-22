# Working on Text Motion

- Read `PHASES.md`, `README.md`, and the relevant files in `docs/` before editing. Check for existing work and preserve it.
- Work in the phase the owner explicitly approved. At the end, summarize the work, list changed files, report validation and open issues, explain decisions, and stop for review. Record approval in `PHASES.md` before starting the next phase.
- Treat `/Users/user/pipiu` as read-only. Use its typography, spacing, proportions, and interaction conventions as the primary reference. Create original brand assets, layouts, and animations. Use Verse Text as a product reference for preview and integration workflows.
- Keep the experience monochrome and light-only. Use Geist 16px at weight 500 with 24px line height for body text and weight 600 for emphasis. Prefer shared shadcn/ui primitives once available. Preserve keyboard behavior, visible focus, accessible names, and responsive layouts.
- Keep strict TypeScript and render routes on the server by default. Keep browser reads and effects within client boundaries and use deterministic initial markup. Keep reusable animations independent of site components and Pipiu audio.
- Register effects under `src/lib/animation/effects/` with stable IDs, source paths, dependencies, and only the controls they implement. Exercise new drivers in `/engine-review/`.
- Preserve Unicode grapheme clusters and line breaks. Respect `prefers-reduced-motion`, avoid animation-driven layout shifts, and cancel pending playback work. Play optional Pipiu cues only after a user gesture, with mute controls and visible feedback.
- Keep the core experience usable without accounts, databases, or external APIs. Use real metadata and verified links. Obtain owner approval before publishing, pushing to a remote, or deploying.
- Use the pinned pnpm version. Run format, lint, typecheck, build, and the export smoke test before review. Update the changelog and relevant docs when behavior or architecture changes.
