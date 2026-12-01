# Architecture — NFT Marketplace

This document captures the implementation plan and initial decisions for the challenge. It must be kept up to date as flows are implemented.

## Scope and stack

- **Required stack:** React, TypeScript, TanStack Router, TanStack Query, Axios, REST APIs, Socket.IO, Tailwind CSS, shadcn/ui, MSW, Playwright, Lighthouse.
- **Mock rule:** all simulated behavior is implemented at the network layer (MSW handlers + Socket.IO-compatible mock binding). No mock data/business-rule shortcuts in components, hooks, or Axios.
- **Domain rules:** ETH values are decimal strings; quantities are integers; API quote is the source for final checkout; order creation is idempotent; data is isolated by user/session.

## Project structure

Feature/domain-first layout:

- `src/app` — bootstrap, providers, router, global styles.
- `src/routes` — TanStack Router file-based route files (thin composition).
- `src/features/*` — domain UI/hooks/services by feature.
- `src/shared/*` — api/query/realtime/contracts/lib/config/ui.
- `src/mocks/*` — MSW handlers, mock DB, fixtures, scenarios, socket binding.
- `src/test/*` — Playwright E2E/visual/utils.
- `lighthouse/` — audit config/scripts.

## Contracts (planned, contract-first)

Zod schemas in `src/shared/contracts` are the source of truth; TS types are inferred. Same schemas are used by API clients, MSW handlers, fixtures, and tests.

### REST resources

| Resource | Operations |
|---|---|
| Session/account | Signup, login, session, logout, expiration |
| NFTs | List with search/filters/sort/pagination, detail by id |
| Favorites | List, add, remove |
| Cart | Get, add/update/remove items |
| Quote | Validate coupon, availability, discount, fees, total |
| Orders | Idempotent create, get status/receipt |
| Profile | Get, update data/avatar, change password |
| Wallets | List, create, update |

### Error envelope

```ts
{ error: { code, message, details? } }
```

Codes: `VALIDATION_ERROR | UNAUTHORIZED | FORBIDDEN | NOT_FOUND | CONFLICT | TRANSIENT_ERROR | RATE_LIMITED`.

## Session and cart policy (planned)

- Session recoverable after refresh; expiration handled during navigation and checkout with context preservation.
- Protected routes: checkout, profile, wallets, favorites, orders. Cart is available to visitors and merged/preserved on auth.
- Logout/user switch clears private query cache, sensitive UI state, and realtime subscriptions/listeners.
- No plain-text password storage; fake credentials only.

## Cache and state strategy (planned)

- **TanStack Router search params** are source of truth for catalog discovery state (q, filters, sort, page); filter/sort/search changes reset page to 1.
- **TanStack Query** for remote state. Query keys include user scope and normalized params.
- Retries only for transient/network/5xx; no retry for 400/401/403/404/409. Mutations default `retry: 0`.
- Invalidate affected queries after mutations; update/invalidate on socket events; reconcile active resources with REST on reconnect.
- Optimistic update required for at least one interaction: favorites toggle with rollback on failure.

## REST + Socket.IO reconciliation (planned)

- Client uses real `socket.io-client`.
- Mock realtime uses MSW-compatible Socket.IO binding connected to the same mock DB/event bus.
- Events carry stable identity/resource/version: `nft.updated`, `order.updated`.
- Client ignores duplicates/old versions; terminal order states never regress.
- On connect/reconnect, refetch active resources (visible NFTs, cart/quote, pending order) via REST.

## Mock scenarios (planned)

Deterministic scenarios required by challenge: success/empty, slow/out-of-order, connection failures and 4xx/5xx, expired session/unauthorized, signup/validation conflict, invalid/expired coupon, price changed/out of stock during purchase, order timeout with idempotency recovery, payment confirmed/refused.

## Limitations / deviations

- F1 foundation only: business flows, full mock DB, complete scenarios, visual fidelity, and full E2E/Lighthouse evidence are pending implementation phases F2-F8.
- Socket.IO MSW binding compatibility must be validated early; transport limitations will be documented here once selected/implemented.
- Fonts/assets from Figma must be added locally when implementing UI; any substitution will be recorded here.
