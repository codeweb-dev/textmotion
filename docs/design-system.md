# Text Motion design system

## Owner review

Open `/design-system/` in the local app. Review the assets, tokens, component states, and preview controls. The review route is statically exported and carries `noindex, nofollow` metadata. See the [desktop](review/desktop.png), [mobile](review/mobile.png), and [code](review/code.png) captures.

The [wordmark](../public/brand/wordmark.svg) uses custom lowercase letterforms drawn as paths. The [motion mark](../public/brand/mark.svg) combines a slanted T with stepped strokes. The [favicon](../src/app/icon.svg) sets the same mark in a dark square for legibility at browser-tab sizes. **Words in motion.** is the brand tagline.

### Foundations

- Geist is self-hosted and uses 16px / 24px at weight 500 for body text and 600 for emphasis and headings. Geist Mono uses 13px / 21px at weight 400 for code and token annotations. The larger display type is reserved for the brand and preview specimens.
- Tailwind's 4px spacing increments and explicit 2px and 20px steps support the audited Pipiu scale. The main container uses 20px, 24px, and 32px gutters and caps at 1200px to fit the review navigation beside the specimens. The sidebar joins the flow below 1024px. Specimens wrap or stack as their available width decreases.
- The surface palette uses white, ink, and neutral grays. Use the `border` token for dividers and the stronger `input` token for control boundaries. The control border has 3.45:1 contrast on white and 3.19:1 on the muted fill. Muted text has 5.31:1 contrast on the muted fill. Inputs use 12px radii, panels use 18px, and pills use full radii. Shadows are reserved for overlays.
- Shared actions use a minimum 44px height. An offset 2px outline marks keyboard focus. Hover uses 140ms and press uses 100ms. Reduced motion disables the press scale, transitions, and specimen animation.

### Component use

| Module               | Primitives                                                                                       |
| -------------------- | ------------------------------------------------------------------------------------------------ |
| `ui/button.tsx`      | Button variants and icon buttons with required accessible labels                                 |
| `ui/fields.tsx`      | Labeled inputs and search fields with native text entry and disabled behavior                    |
| `ui/selection.tsx`   | Radix select, slider, tabs, and toggle with accessible names supplied by callers                 |
| `ui/overlays.tsx`    | Radix tooltip, popover, and modal dialog with portal positioning and focus management            |
| `ui/specimens.tsx`   | Badge, code block, animation preview, and fieldset-based control group                           |
| `ui/copy-button.tsx` | Copy action with clipboard status and a manual-selection fallback                                |
| `layout.tsx`         | Brand link, header, navigation, content container, section, responsive grid, sidebar, and footer |

The review lets you edit multiline preview text, adjust weight or duration, replay, reset, and switch to a copyable React snippet. Radix provides keyboard handling for composite controls. The shared preview preserves the supplied text with `white-space: pre-wrap`. The specimen animates the whole text element so it never splits grapheme clusters.

The public site and design system review start with sound off. Enabling the Interaction sounds control lets later actions play Pipiu's `click` or `pop` cue. Mute stops the current cue. The WAVs were rendered from `@pipiu/core` 0.1.1 at the audited revision with `exportWav(id, { volume: 0.25 }, 44100)`. The [Pipiu license](../public/sounds/LICENSE.txt) accompanies them. The files are local to Text Motion and the audio control is independent of the preview primitives.

## Animation review gallery

The Phase 4 review combines the shared container, search field, toggle, button, preview, and code block with native disclosures. Category and quality labels appear as text, playback status sits beside the action, and each card exposes only its registered controls. Preview text uses the display scale and gallery controls retain the approved Geist body typography. The grid uses one column on small screens, two from 768px, and three from 1280px.

## Interactive playground

Phase 6 adds `/playground/` using the 1200px container, monochrome light-only chrome, Geist 16px body text, and Geist Mono tabular numeric readouts. A compact single-row toolbar pairs a searchable animation picker popover and previous/next controls with curated preset toggles. Below it, the preview canvas (customizable font size, weight, alignment, hex colors with contrast readout, dimensions, and fullscreen dialog) leads the left column alongside a tabbed `Animation | Canvas` settings panel, followed by a full-width code panel (`React / TypeScript`, `Component source`, `Configuration`) with clipboard actions for code, JSON configuration, and AI-agent handoff. Custom background colors apply only to the preview stage inside the canvas border, never to the website theme.

## Pipiu design system audit

Phase 1 audit of the local Pipiu checkout at `/Users/user/pipiu`, revision `56418f4`. Pipiu is the primary reference for Text Motion's proportions and interaction conventions. Phase 2 applies the audited patterns to the Text Motion tokens and primitives.

Phase 5 revisited the local source and the live homepage at 1440px and 390px. The public site uses the same compact heading scale, 640px reading column, and mobile popover pattern. A wider library uses Pipiu’s 960px column. Original Text Motion samples supply the visual content inside shared preview surfaces. The footer groups the live library and project links below the wordmark. [Pipiu](https://pipiu.madebyallen.fun/)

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
