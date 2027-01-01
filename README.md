# Text Motion

**Words in motion.**

Beautiful, open-source text animations for the web. Created by Made by Allen.

Browse all 40 effects at `/animations/` or customize them in `/playground/`. The animation pages and playground provide standalone React and browser JavaScript, CSS, TypeScript declarations, usage and configuration snippets, and a self-contained Markdown handoff.

The pnpm workspace contains unpublished previews of [`@textmotion/core`](packages/core/README.md) and [`@textmotion/react`](packages/react/README.md). Both distribution paths work independently of the website. [Distribution guide](docs/distribution.md)

## Local development

Use Node.js 22.22.1 or newer and pnpm 12.29.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://localhost:3000/` for the website or `http://localhost:3000/animations/` for the library. The production build writes the static site to `out/`.

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm build
pnpm test
```

The tests cover Unicode segmentation, playback configuration, and the static export, including all 40 detail pages and their standalone sources. Use `pnpm test:integration` to build and test packed archives in isolated Vite and Next.js consumers with Playwright. The [public browser checks](docs/architecture.md#public-site-validation) use the same export for navigation, search, previews, and accessibility. The [phase plan](PHASES.md) records approvals and the remaining work.

- [Contributor instructions](AGENTS.md)
- [Phase approvals and roadmap](PHASES.md)
- [Animation inventory and reuse](docs/animation-collection.md)
- [Architecture](docs/architecture.md)
- [Design system and Pipiu audit](docs/design-system.md)
- [Planned website](https://textmotion.madebyallen.fun)
