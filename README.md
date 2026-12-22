# Text Motion

**Words in motion.**

Beautiful, open-source text animations for the web. Created by Made by Allen.

Phase 5 adds the homepage, the public library at `/animations/`, and dedicated pages for all 40 text effects. Each effect page includes a live preview, basic settings, and copyable React usage and source. The internal review routes remain available at `/animation-review/`, `/engine-review/`, and `/design-system/`.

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

The tests cover Unicode segmentation, playback configuration, and the static export, including all 40 detail pages. The [public browser checks](docs/architecture.md#public-site-validation) use the same export for navigation, search, previews, and accessibility. The [phase plan](PHASES.md) records approvals and the remaining work.

- [Contributor instructions](AGENTS.md)
- [Phase approvals and roadmap](PHASES.md)
- [Animation inventory and reuse](docs/animation-collection.md)
- [Architecture](docs/architecture.md)
- [Design system and Pipiu audit](docs/design-system.md)
- [Planned website](https://textmotion.madebyallen.fun)
