# AGENTS.md

## Read first
- `CHALLENGE.md` is the challenge spec (source of truth for requirements). `README.md` is the solution README; `ARCHITECTURE.md` tracks decisions/contracts/limitations.
- Detailed execution plan: `/home/ofs/.opencode/plan/nft-marketplace-implementation-plan.md`.

## Commands (pnpm, Node >=22)
- Install/setup: `pnpm install && cp .env.example .env && pnpm exec msw init public --save`
- Dev/build: `pnpm dev`, `pnpm build`, `pnpm preview`
- Verify: `pnpm lint`, `pnpm typecheck`, `pnpm build`
- E2E: `pnpm test:e2e` (builds + previews on `127.0.0.1:4173` per `playwright.config.ts`); focused: `pnpm test:e2e -- src/test/e2e/smoke.spec.ts --project=chromium-desktop`
- Lighthouse: `pnpm lighthouse` (builds, previews, runs 3x/page/profile, writes `reports/lighthouse/`)

## Non-negotiable challenge constraints
- Required stack must be used effectively: React, TypeScript, TanStack Router, TanStack Query, Axios, REST, Socket.IO, Tailwind, shadcn/ui, MSW, Playwright, Lighthouse.
- **Mocks at network layer only**: MSW handlers + Socket.IO-compatible mock binding. No mock data/business rules in components, hooks, or Axios. Realtime tests/events must go through real `socket.io-client`.
- Domain rules: ETH values are decimal strings (never JS `number` for money math); quantities are integers; API quote is final checkout reference; order creation is idempotent; isolate data by user/session.

## Architecture / wiring
- Feature/domain-first: `src/app` bootstrap/providers/router/globals; `src/routes` thin TanStack Router file-based routes; `src/features/*` domain logic; `src/shared/{api,query,realtime,contracts,lib,config,ui}`; `src/mocks/{handlers,db,fixtures,scenarios,socket}`; `src/test/{e2e,visual,utils}`.
- TanStack Router: `@tanstack/router-plugin` generates `src/routeTree.gen.ts` (gitignored, do not hand-edit). Route search params are typed via Zod `validateSearch`; links to routes with required search must include `search`.
- App entry: `src/app/main.tsx` starts MSW worker before render when `VITE_MSW=on`; Axios base URL comes from `VITE_API_BASE_URL` (`src/shared/config/env.ts`).
- Contracts: Zod schemas in `src/shared/contracts` are the intended source of truth; reuse across API clients, MSW handlers, fixtures, and tests.

## Gotchas
- `src/routeTree.gen.ts` is generated; if route/type errors appear after route changes, run dev/build/typecheck to regenerate.
- Playwright and Lighthouse expect a working build/preview; keep mocks/scenarios deterministic and resettable.
- Keep `README.md` and `ARCHITECTURE.md` updated as implementation progresses (challenge requires setup, scenarios, contracts/events, cache/reconciliation, limitations/deviations).
