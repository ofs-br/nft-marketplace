# AGENTS.md

## Read first
- Challenge spec: `docs/challenge.md`. Solution README: `README.md`.
- Architecture, structure, contracts, decisions and limitations: [docs/architecture.md](./docs/architecture.md).
- Development workflow (branch, plan updates, commit authorization, PR): [docs/workflow.md](./docs/workflow.md).

## Commands (pnpm, Node >=22)
- Install: `pnpm install && cp .env.example .env && pnpm exec msw init public --save`
- Dev/build: `pnpm dev`, `pnpm build`, `pnpm preview`
- Verify: `pnpm lint`, `pnpm typecheck`, `pnpm test:unit`, `pnpm build`
- E2E: `pnpm test:e2e`; focused: `VITE_E2E=on pnpm exec playwright test <spec> --project=chromium-desktop`
- Lighthouse: `pnpm lighthouse`

## Non-negotiable constraints
- Use the required stack effectively: React, TypeScript, TanStack Router, TanStack Query, Axios, REST, Socket.IO, Tailwind, shadcn/ui, MSW, Playwright, Lighthouse.
- Mocks only at the network layer (MSW + Socket.IO binding): no mock data/business rules in components, hooks or Axios; realtime tests must use real `socket.io-client`.
- Money as decimal strings (never JS `number`); quantities are integers; API quote is final; order creation is idempotent; isolate data by user/session.
- No hardcoded Tailwind values for height, width, border radius or text. Use `src/app/globals.css` tokens (`h-control`, `max-w-auth`, `rounded-control`, `text-body-sm`, etc.); create a semantic token when one is missing. See the design system section in [docs/architecture.md](./docs/architecture.md).

## Development workflow
- Every task starts on a branch created from an up-to-date `develop` (`feat/<slug>`, `fix/<slug>`, `chore/<slug>`, `docs/<slug>`, etc.); never commit or push directly to `develop` or `main`.
- When the task is done, update `docs/development-plan.md`: mark `[x]` only items with evidence (code/test/PR) and record the branch/PR.
- Ask the user for explicit authorization before committing. That authorization covers commit + push + opening the PR; merging into `develop` is a human decision (squash, after green CI).
- Before requesting the commit, run `pnpm lint && pnpm typecheck && pnpm test:unit && pnpm build` (plus `pnpm test:e2e` when the change affects an E2E flow).
- Use Conventional Commits and open the PR against `develop` with `gh pr create`.
- Full process and PR template: [docs/workflow.md](./docs/workflow.md).

See [docs/architecture.md](./docs/architecture.md) for wiring, query/cache policy, scenarios, gotchas and deviations.
