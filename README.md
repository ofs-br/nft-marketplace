# NFT Marketplace — Frontend Challenge

Boilerplate/implementation workspace for the [challenge spec](./docs/challenge.md), following the required stack: React, TypeScript, TanStack Router, TanStack Query, Axios, REST, Socket.IO, Tailwind CSS, shadcn/ui, MSW, Playwright, and Lighthouse.

## Status

The home marketplace follows the Pencil desktop/mobile layouts: a persistent desktop filter rail and three-column grid, plus a mobile search, tabs, two-column grid, favorite control and bottom navigation. NFT artwork assets are bundled under `src/assets/ntfs`.

The repository contains the **F1 foundation and F2 network-mock layer**: Zod contracts, deterministic fixtures and mock DB, REST handlers, scenario controls, persistence/reset, and the MSW Socket.IO binding. The signup modal (header/mobile entry, shadcn dialog, RHF + Zod validation, MSW conflict handling and auto-login with persisted session) is also implemented. The login form, social OAuth and the later roadmap phases remain in progress. The detailed execution plan is at `/home/ofs/.opencode/plan/nft-marketplace-implementation-plan.md`.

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
- `VITE_SOCKET_PATH` — Socket.IO mock endpoint (default `/socket.io`)

## Kurio design tokens

The application uses the Kurio dark design system: espresso surfaces, copper
primary actions, warm ivory text, and Roboto Mono for the main interface.
Roboto Mono and Inter are loaded from Google Fonts in `index.html`. The
semantic shadcn tokens are mapped in `src/app/globals.css`, and typography is
available through `Text` in `src/components/ui/text.tsx` with the variants
`display-lg`, `display-sm`, `headline-lg`, `headline-md`, `title-lg`,
`title-md`, `body-lg`, `body-md`, `label-lg`, `label-md`, `label-sm`, and
`caption`.

## Demo accounts

- `ava@example.com` / `password123`
- `leo@example.com` / `password123`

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

Select a scenario with `VITE_MOCK_SCENARIO=<id>` or `?scenario=<id>`. The query parameter takes priority; the selected scenario is persisted for refresh. Switching or resetting a scenario reseeds its deterministic mock database.

Available scenarios: `happy-path`, `empty`, `slow-out-of-order`, `network-flaky`, `session-expired`, `signup-conflict`, `coupon-invalid`, `price-changed`, `order-timeout-recovery`, `payment-confirmed`, and `payment-refused`. `network-flaky` drops every second cart read and returns HTTP 503 on every third catalog read; `order-timeout-recovery` drops the first order response after persisting the pending order.

Control endpoints are served by MSW for local development and E2E use:

- `GET /api/__mock/status` — active scenario, seed counts, socket clients, and event versions.
- `POST /api/__mock/reset` with optional `{ "scenario": "happy-path" }` — reset the current or named scenario.
- `POST /api/__mock/scenario` with `{ "scenario": "price-changed" }` — switch scenario and reseed.
- `POST /api/__mock/session/expire` — expire active sessions.
- `POST /api/__mock/events/nft-updated` and `/api/__mock/events/order-updated` — mutate mock state and emit the matching event.

These controls are API-based; there is no scenario panel in the UI yet. `pnpm test:e2e` enables a test-only socket harness in its build so Playwright exercises the real `socket.io-client` against the MSW binding.

## Architecture

See [docs/architecture.md](./docs/architecture.md) for contracts, session/cart policy, cache strategy, REST/Socket reconciliation, limitations, and design deviations.

## Deploy (Vercel)

- `vercel.json` includes an SPA rewrite to `index.html` so deep links/refresh work on all routes.
- Keep mocks active in the published build (`VITE_MSW=on`) so REST + Socket.IO simulation works without a real backend.
- Recommended Vercel env vars: `VITE_MSW=on`, `VITE_API_BASE_URL=/api`, `VITE_SOCKET_PATH=/socket.io` (optionally `VITE_MOCK_SCENARIO=happy-path`).
- The published URL must correspond to the delivered code and have mocks/realtime active.
