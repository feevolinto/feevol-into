# feevol-into

Feevol Into's portfolio: an aviation-themed one-page Next.js site with six case study pages, deployed to Vercel through GitHub Actions.

- Spec: [docs/SPEC.md](docs/SPEC.md)
- Positioning and copy: [docs/POSITIONING.md](docs/POSITIONING.md)
- Team orchestration: [docs/ORCHESTRATION.md](docs/ORCHESTRATION.md)
- Working rules for agents: [CLAUDE.md](CLAUDE.md)

## Getting started

Needs Node 24 (see `.nvmrc`) and pnpm, which is pinned in `package.json` and provided by Corepack:

```sh
corepack enable pnpm --install-directory ~/.local/bin   # once per machine, no sudo
pnpm install
pnpm dev -p 3101                                         # use your own port
```

| Script              | What it does                                       |
| ------------------- | -------------------------------------------------- |
| `pnpm dev`          | Dev server (`-p <port>` to choose the port)        |
| `pnpm build`        | Production build; every route must be static       |
| `pnpm start`        | Serve the production build (`-p <port>`)           |
| `pnpm lint`         | ESLint, zero warnings allowed                      |
| `pnpm typecheck`    | Generates Next.js route types, then `tsc --noEmit` |
| `pnpm test`         | Vitest, once (`pnpm test:watch` to watch)          |
| `pnpm format`       | Prettier, write                                    |
| `pnpm format:check` | Prettier, check only                               |

Unit tests go in `tests/unit/` or beside the code as `*.test.ts(x)`. Import from the repo root with `@/`, for example `@/components/ui/Button`.
