# @textmotion/react

React 19 text animation components and playback controls for React, Vite, and the Next.js App Router. Version 0.1.0 is an unpublished preview. React 19 and the matching `@textmotion/core` preview are peer dependencies. A web app also needs its usual React DOM renderer.

## Try local archives

From the Text Motion checkout run `pnpm build:packages`, `pnpm --filter @textmotion/core pack`, and `pnpm --filter @textmotion/react pack`. Put both archives in a React project and run one command.

```sh
pnpm add ./textmotion-core-0.1.0.tgz ./textmotion-react-0.1.0.tgz
npm install ./textmotion-core-0.1.0.tgz ./textmotion-react-0.1.0.tgz
yarn add ./textmotion-core-0.1.0.tgz ./textmotion-react-0.1.0.tgz
bun add ./textmotion-core-0.1.0.tgz ./textmotion-react-0.1.0.tgz
```

Public registry installation follows publication. For a copy-and-paste integration, use the React module, CSS, and optional TypeScript declaration on any animation page.

## React and Next.js

Use a per-effect import to bundle only the selected effect. Load the stylesheet once. In Next.js you can import it from the root layout, and use the animation from a Server Component when all props are serializable. Put hooks, event handlers, and playback refs in a Client Component.

```tsx
"use client"

import { TextMotion, useTextMotion } from "@textmotion/react/effects/wave"
import "@textmotion/react/styles.css"

export function Example() {
  const player = useTextMotion()
  return (
    <>
      <TextMotion
        ref={player}
        text={"Hello, world.\nこんにちは。"}
        config={{ duration: 900, delay: 100, stagger: 70, loop: false }}
      />
      <button type="button" onClick={() => player.current?.replay()}>
        Replay
      </button>
    </>
  )
}
```

The root also exports `TextMotion` with a typed `effect` prop for runtime selection. Every component accepts `text`, `config`, `className`, `locale`, `forceReducedMotion`, `suspendWhenHidden`, `onStatus`, and `ref`. Use the exported `Config` and `defaultConfig` from a per-effect entry to inspect its supported options and defaults. Duration, delay, and stagger are milliseconds. `customBezier` applies with `easing: "custom"`, and `stagger` applies to split text. `fromText` belongs to Word Morph and `phase` belongs to effects with an exit variant.

`useTextMotion()` returns a ref with `play`, `pause`, `resume`, `replay`, `reset`, and `activate`. Default playback is manual. `trigger: "visible"` starts once in view. `trigger: "interaction"` waits for `activate()`. Readable text renders during SSR and hydration. Animation layers are decorative, and system reduced motion is honored.

The package provides ESM, TypeScript declarations, and CSS. License is MIT. See [LICENSE](LICENSE).
