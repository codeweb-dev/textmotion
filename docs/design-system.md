# Design system reference

Phase 1 audit of the local Pipiu checkout at `/Users/user/pipiu`, revision `56418f4`. Pipiu is the primary reference for Text Motion's proportions and interaction conventions. Phase 2 owns the Text Motion tokens, wordmark, icons, and shared primitives.

## Typography and color

| Area                       | Pipiu reference                                                                                                             |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Body and small text        | Geist, 16px, weight 500, 24px line height, normal tracking                                                                  |
| H1 through H4 and emphasis | Geist, 16px, weight 600, 24px line height, normal tracking                                                                  |
| Code                       | Geist Mono, 13px, weight 400, 21px line height                                                                              |
| Canvas and surfaces        | White `#FFFFFF`, light mode enforced via `color-scheme: only light`                                                         |
| Text                       | Primary `#0F0F0F`, secondary `#525252`, muted `#666666`                                                                     |
| Action and state           | Dark primary `#0F0F0F` with white text, hover `#F6F6F6`, default border `#EAEAEA`, strong border `#333333`, focus `#000000` |

The canonical recipes live in `packages/ui/src/tokens/tokens.json` and `component-tokens.json`. `generate.ts` resolves aliases into CSS consumed by `packages/ui/src/styles/global.css` and `components.css`. The global layer loads self-hosted fonts with metric-adjusted fallbacks, wraps long content, and applies strong visible focus. `apps/web/styles/site.css` handles route-specific presentation. Pipiu's homepage and docs use spacing, weight, and foreground color to establish hierarchy within the compact type scale.

## Layout and component proportions

| Area                     | Pipiu reference                                                                                                                                                                        |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Spacing scale            | `0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96px`                                                                                                                                 |
| Radius scale             | `4, 6, 10, 12, 14, 18, 24px` and full                                                                                                                                                  |
| Outlines                 | 1px standard border, 2px strong border, 2px focus outline with a 3px offset                                                                                                            |
| Layout tokens            | `640 / 1024 / 1440px` breakpoints, `4 / 8 / 12` columns, `16px` gutters, `16 / 24 / 32 / 48px` outer insets, `648px` reading width                                                     |
| Actual shared containers | `PageContainer` uses 640px and 960px max widths with 20px and 24px responsive horizontal padding. `.frame` uses the generated layout tokens. The docs article caps its width at 660px. |
| Controls                 | Typical buttons are 36–44px high, with a 40px default. Pills suit navigation and compact actions, while 12–18px corners suit fields and surfaces. The touch-target token is 44px.      |
| Icons                    | Lucide, 16px inline, 18px default, 20px for playback, 2px stroke                                                                                                                       |

`packages/ui/src/components/ui/` uses shadcn-style source-owned components, Radix for composite controls, CVA variants, and `data-slot` hooks. `Button`, `Surface`, `TextLink`, `SegmentedControl`, and `SliderField` show how to keep shared styling and semantics local to each primitive. Collection views share search and filters across list and grid modes. The playground labels sliders, uses tabular numerals for live values, and keeps playback and configuration controls distinct.

## Navigation, footer, and interaction

- `apps/web/components/header.tsx` uses a compact home link, desktop pill navigation, and a Radix popover when the header's own width drops below 36rem. Active links use `aria-current`. The mobile popover handles Escape, keyboard movement, and focus restoration. The root layout provides a skip link.
- `apps/web/components/site-footer.tsx` repeats the identity and a library entry point, then groups links by product, developers, community, and legal. The columns wrap into two columns on mobile. Adopt the grouping principle and use only destinations Text Motion actually has.
- Pipiu's motion tokens specify 100ms press, 140ms hover, 180ms micro feedback, and 200ms page transitions. Typical presses scale to about `0.96–0.97`. Preserve visible focus, disable nonessential motion under reduced motion, and gate hover feedback for hover-capable pointers.
- `apps/web/hooks/use-ui-sound.ts` maps action intent to public Pipiu cues, checks mute and volume, deduplicates events, and applies cooldowns. Hover cues require a fine pointer and already-unlocked audio. Use a small subset of public cues through a client boundary when controls exist, with quiet levels and user-controlled mute. Pair sound with visible feedback and accessible status text.
- `apps/web/lib/docs/`, `docs-navigation.ts`, `docs-markdown.ts`, and `components/docs/` provide typed page content, grouped navigation, command search, integration snippets, and consistent copy, Markdown, and AI actions. The desktop sidebar becomes a compact section picker on small screens. Text Motion can share one source for its page content, search index, and Markdown exports.

Keep the sibling relationship in typography, scale, spacing, and feedback. Create original Text Motion assets and compositions. Integrate Pipiu sounds through its public API under its documented license. Reference paths above are relative to the Pipiu checkout. [Pipiu](https://pipiu.madebyallen.fun)

## Verse Text

Take the product idea of an inspectable, interactive text effect with a clear path from preview to integration. Build Text Motion's own controls and component sources. The live reference was unreachable during this audit, so specific interface and integration details remain unverified. [Verse Text](https://verse.rajatsethii.in/)
