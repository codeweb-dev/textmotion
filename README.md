# Text Motion

**Words in motion.**

Beautiful, open-source text animations for the web. Created by Made by Allen.

Text Motion is in Phase 1 review. The local app serves a static foundation page. The animation catalog, playground, and component distribution are planned in [PHASES.md](PHASES.md).

## Local development

Use Node.js 22.22.1 or newer and pnpm 12.29.0.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open `http://localhost:3000`. The production build writes the static site to `out/`.

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm build
pnpm test
```

The smoke test reads the generated homepage after `pnpm build`.

- [Contributor instructions](AGENTS.md)
- [Phase approvals and roadmap](PHASES.md)
- [Architecture](docs/architecture.md)
- [Pipiu design system audit](docs/design-system.md)
- [Planned website](https://textmotion.madebyallen.fun)
