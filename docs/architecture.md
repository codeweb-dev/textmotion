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

## Later phase boundaries

- **Animation catalog.** A typed registry will identify each effect by stable slug and category and supply its defaults, controls, and documentation metadata. Keep browser playback out of search and documentation data. The six categories are Reveal, Typing, Motion, Distortion, Transformation, and Visual effects.
- **Playback.** Prefer CSS for fixed effects and use Web Animations API or Motion when playback control or choreography warrants it. Define duration, delay, and stagger in milliseconds and speed as a playback multiplier. Cancel active animations and scheduled work on replay, reset, prop changes, or unmount. Reset restores defaults, and replay restarts the current configuration.
- **Text and accessibility.** Preserve Unicode grapheme clusters, whitespace, and line breaks. Establish deterministic segmentation for server and first client render wherever the same markup is rendered in both. Render a single readable text equivalent when visual fragments are hidden from assistive technology. Keep the preview sized for its text and display a readable final state when reduced motion is requested.
- **Site and playground.** Pre-render searchable catalog content, documentation, and individual effect routes. Keep live filtering, preview controls, and clipboard state in client islands. Store editable preview state in memory unless a product requirement calls for persistence. The animation library remains usable without audio or third-party services.
- **Distribution and docs.** Make preview imports and downloadable source share the same effect implementation. Verify each distributed example in a consumer project, document only dependencies it actually uses, and derive installation snippets and Markdown from shared inputs. Verify provider links and keep a copyable fallback for AI handoff. Use `public/agents.md` for integration guidance once the public API exists. Root `AGENTS.md` is for contributors.

Phase 2 adds Lucide for interface icons and local Pipiu cue exports for optional interaction feedback. Package naming, licensing, publishing, and deployment belong to the later integration and launch phases.
