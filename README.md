# NFT Marketplace — Frontend Challenge

Boilerplate/implementation workspace for the [challenge spec](./CHALLENGE.md), following the required stack: React, TypeScript, TanStack Router, TanStack Query, Axios, REST, Socket.IO, Tailwind CSS, shadcn/ui, MSW, Playwright, and Lighthouse.

## Status

This repository currently contains the **F1 foundation boilerplate** (Vite+React+TS, pnpm, TanStack Router file-based, Query/Axios/realtime/config/contracts/MSW/Playwright/Lighthouse scaffolding, route shells, and initial docs). The detailed execution plan is at `/home/ofs/.opencode/plan/nft-marketplace-implementation-plan.md`.

## Setup

```bash
pnpm install
cp .env.example .env
pnpm exec msw init public --save
pnpm dev
```

## Environment variables

See `.env.example`. Key vars:
- `VITE_API_BASE_URL` — REST base URL (MSW intercepts in mock mode)
- `VITE_MSW` — `on|off` (keep on for demo/deploy)
- `VITE_MOCK_SCENARIO` — deterministic scenario id
- `VITE_MOCK_LATENCY` — optional latency override

## Scripts

```bash
pnpm dev
pnpm build
pnpm preview
pnpm typecheck
pnpm lint
pnpm test:e2e
pnpm lighthouse
```

## Mock scenarios / reset

Planned deterministic scenarios (see plan): `happy-path`, `empty`, `slow-out-of-order`, `network-flaky`, `session-expired`, `signup-conflict`, `coupon-invalid`, `price-changed`, `order-timeout-recovery`, `payment-confirmed`, `payment-refused`. Scenario selection/reset will be exposed through config and demo controls during implementation; mock persistence reset restores a known state.

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for contracts, session/cart policy, cache strategy, REST/Socket reconciliation, limitations, and Figma deviations.

## Deploy

Deploy is required (Vercel recommended). SPA rewrite must support direct access/refresh to all routes. Published build must have mocks and realtime simulation active and correspond to delivered code.
