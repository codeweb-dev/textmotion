# @textmotion/core

Framework-independent text effects, typed playback configuration, and Unicode segmentation. Version 0.1.0 is an unpublished preview. This package has no runtime dependencies. It uses browser DOM and Web Animations APIs when mounted.

## Try a local archive

From the Text Motion checkout run `pnpm build:packages` and `pnpm --filter @textmotion/core pack`. Put `textmotion-core-0.1.0.tgz` in your consumer project and run one command.

```sh
pnpm add ./textmotion-core-0.1.0.tgz
npm install ./textmotion-core-0.1.0.tgz
yarn add ./textmotion-core-0.1.0.tgz
bun add ./textmotion-core-0.1.0.tgz
```

Public registry installation follows publication. The animation pages also supply downloadable browser ES modules and CSS for projects without a bundler.

## Browser usage

Render a readable text node and empty decorative overlay. Add `dir="auto"` to let the browser choose text direction. Preserve both children while the animation is mounted.

```html
<div id="headline" class="tm-text" dir="auto">
  <div class="tm-source">Welcome to Text Motion.</div>
  <div class="tm-overlay" aria-hidden="true"></div>
</div>
<button type="button" id="replay">Replay</button>
```

```ts
import { mountTextMotion } from "@textmotion/core/effects/soft-reveal"
import "@textmotion/core/styles.css"

const root = document.querySelector<HTMLElement>("#headline")!
const player = mountTextMotion(root, { config: { duration: 720, easing: "smooth" } })
document.querySelector("#replay")!.addEventListener("click", player.controls.replay)

// On unmount, remove any listeners you registered and call player.dispose().
```

Import the root `mountTextMotion(root, { effect, config })` to select an effect at runtime. Use a per-effect import when the ID is known at build time. Each effect entry also exports its read-only `defaultConfig` and a TypeScript `Config` type.

Options include `locale`, `forceReducedMotion`, `suspendWhenHidden`, and `onStatus`. Users’ system reduced-motion preferences apply by default. Controls expose `play`, `pause`, `resume`, `replay`, `reset`, and `activate`. An interaction trigger runs when the caller invokes `activate()`. The root also exports `segmentText`, `resolveEasing`, and `normalizeBezier`.

ESM is available at the root and per-effect subpaths. CommonJS is available at the root. Use the exported stylesheet for the readable source, motion layers, and Wave keyframes. Mount only after the DOM exists and call `dispose()` before removing or remounting the same element.

License is MIT. See [LICENSE](LICENSE).
