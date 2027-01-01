# Developer integration

## Architecture

Text Motion follows Pipiu’s private workspace, typed exports, framework-independent core, and framework adapter pattern. Pipiu’s release runbook uses pnpm to resolve workspace dependency ranges in archives, inspects the packed files, and releases the core before its adapters. Text Motion keeps its website at the workspace root and uses the existing effect registry as the source for both packages and standalone files. The React adapter imports public core entry points, so a future Vue or Nuxt adapter can use the same DOM playback contract. [Pipiu package configuration](https://github.com/codeweb-dev/pipiu/tree/main/packages) · [Pipiu release workflow](https://github.com/codeweb-dev/pipiu/blob/main/NPM_RELEASE.md)

| Distribution                                       | API                                                                    | Contents                                                                                  |
| -------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| [`@textmotion/core`](../packages/core/README.md)   | `mountTextMotion`, `segmentText`, `normalizeBezier`, `resolveEasing`   | ESM root and 40 effect entries, CommonJS root, declarations, CSS, README, and MIT license |
| [`@textmotion/react`](../packages/react/README.md) | `TextMotion`, `useTextMotion`, per-effect `defaultConfig` and `Config` | Client-marked ESM root and 40 effect entries, declarations, CSS, README, and MIT license  |
| Standalone React                                   | `TextMotion`, `useTextMotion`, `defaultConfig`                         | One readable ES module per effect, matching `.d.mts` and CSS, and a license               |
| Standalone JavaScript                              | `mountTextMotion`, `defaultConfig`                                     | One dependency-free browser ES module per effect and matching CSS                         |

The packages and copied sources use the same DOM playback code as the website. Standalone files carry their own effect and runtime implementation. The React adapter externalizes React and Core. The CSS export contains the shared overlay layout and Wave keyframes. Import the per-effect entry to include only the effect you use, or use the root API to choose an effect at runtime. Engine modules and chunk paths are private.

## Integrate an effect

Select **Copy component**, **Copy usage**, or **Copy configuration** on an animation page or in the playground. The source tab includes the stylesheet, declaration, and license files. **Copy for agent** and **View as Markdown** produce the same self-contained handoff with dependencies, setup, supported configuration, current preview text, and complete source. Plain JavaScript examples use browser modules and CSS without React.

Configuration overrides use milliseconds for `duration`, `delay`, and `stagger`. Common options include easing presets, custom cubic Bézier, direction, speed, repeat, loop, and trigger. The per-effect types document supported units and controls such as `intensity`, `phase`, and `fromText`. The readable text and hidden overlay render deterministically. Browser playback begins only after mounting, preserves Unicode and line breaks, and responds to reduced motion.

## Local package verification

```sh
pnpm build:packages
pnpm --filter @textmotion/core pack
pnpm --filter @textmotion/react pack
pnpm exec playwright install chromium
pnpm test:integration
```

Use the local archive commands in either package README. For TypeScript projects that check side-effect imports, keep the CSS declaration alongside the copied stylesheet and enable `allowArbitraryExtensions` if your framework has no ambient CSS types. The public npm endpoints for [`@textmotion/core`](https://registry.npmjs.org/@textmotion%2fcore) and [`@textmotion/react`](https://registry.npmjs.org/@textmotion%2freact) returned HTTP 404 on 2026-12-22. Confirm npm scope control and recheck both names before an approved release. The package manifests retain the private flag for this phase. Public install commands belong after registry publication.

The integration runner packs both artifacts into temporary directories, creates isolated Vite and Next.js App Router projects, runs strict TypeScript checks, and builds Vite client and SSR output, and starts the production Next.js App Router server for request-time rendering. It exercises browser hydration with Playwright and checks a no-framework HTML page for each effect. Set `TEXTMOTION_PLAYWRIGHT` to an installed Playwright module and optionally point `TEXTMOTION_CHROMIUM` at a Chromium executable. An offline run can use `TEXTMOTION_OFFLINE=1` and `TEXTMOTION_TEST_STORE` pointing to a populated pnpm store. [Playwright browser setup](https://playwright.dev/docs/browsers#install-browsers)

The preview targets React 19 and modern browsers with Web Animations and `Intl.Segmenter`. OS reduced-motion settings and oversized split text can yield static text. Vite and Next.js use ESM. CommonJS support covers the core root.
