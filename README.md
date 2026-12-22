# Text Motion

**Words in motion.**

Beautiful, open-source text animations for the web. Created by Made by Allen.

Text Motion is in Phase 3 review. The local app serves the design system at `/design-system/` and the six reference effects at `/engine-review/`. The animation catalog, playground, and component distribution are planned in [PHASES.md](PHASES.md).

## Local development

Use Node.js 22.22.1 or newer and pnpm 12.29.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://localhost:3000/engine-review/` for the animation engine review. The production build writes the static site to `out/`.

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm build
pnpm test
```

The tests check Unicode segmentation, playback configuration, and the exported pages and assets. The optional [Chromium review checks](docs/architecture.md#engine-validation) run against the built export.

- [Contributor instructions](AGENTS.md)
- [Phase approvals and roadmap](PHASES.md)
- [Architecture](docs/architecture.md)
- [Design system and Pipiu audit](docs/design-system.md)
- [Planned website](https://textmotion.madebyallen.fun)
