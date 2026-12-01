# Architecture — NFT Marketplace

This document captures implementation decisions and contracts for the challenge. It must be kept up to date as flows are implemented.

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

## Section 2 baseline (routing/state/layers/contracts)

### Routing

- TanStack Router file-based routes in `src/routes`; `routeTree.gen.ts` is generated.
- Router context exposes `queryClient` for `beforeLoad` guards/data preconditions.
- Public routes: `/`, `/nfts/$nftId`, `/cart`, `/login`, `/signup`, and not-found.
- Protected routes (`beforeLoad` + `requireAuth`): `/checkout`, `/profile`, `/wallets`, `/orders/$orderId`.
- Auth redirect uses safe internal paths only (`/login?redirect=/internal/path...`).

### Catalog URL state

- Source of truth: Zod `catalogSearchSchema` in `src/shared/contracts/catalog.ts`.
- Normalization helper `normalizeCatalogSearch` trims/dedups/sorts arrays and defaults `page=1`.
- Search/filter/sort changes must reset page to 1; query keys and Axios params use normalized search.

### Contracts (source of truth)

Zod schemas in `src/shared/contracts` are the contract source; TS types are inferred. Same schemas are intended for API clients, MSW handlers, fixtures, and tests.

REST resources (minimum):

| Resource | Operations |
|---|---|
| Session/account | Signup, login, session, logout, expiration |
| NFTs | List with search/filters/sort/pagination, detail by id |
| Favorites | List, add, remove |
| Cart | Get, add/update/remove items |
| Quote | Validate coupon, availability, discount, fees, total (`version`, `expiresAt`) |
| Orders | Idempotent create, get status/receipt snapshot |
| Profile | Get, update data/avatar, change password |
| Wallets | List, create, update |

Error envelope:

```ts
{ error: { code, message, details?: [{ field?, code?, message }] } }
```

Codes: `VALIDATION_ERROR | UNAUTHORIZED | FORBIDDEN | NOT_FOUND | CONFLICT | TRANSIENT_ERROR | RATE_LIMITED`.

### HTTP layer

- Single Axios client in `src/shared/api/http.ts`.
- Request interceptor passes `AbortSignal`; adds `Idempotency-Key` only when explicitly provided by order creation call.
- Response interceptor normalizes to `ApiError` (`status, code, message, details, isTransient, isAuthExpired`).
- Domain clients in `src/shared/api/*-client.ts` parse responses with Zod at the boundary.

### Query/state layer

- TanStack Query is remote-state source. Query key factory in `src/shared/query/keys.ts` includes user/guest scope and normalized catalog params.
- Defaults: retry transient/network/5xx only (max 2), no retry for 400/401/403/404/409, mutations `retry: 0`.
- Invalidation helpers in `src/shared/query/invalidation.ts` centralize mutation/event cache reconciliation.
- Logout/user switch must cancel/remove private queries and clear sensitive UI/session state.

### Realtime integration points (Socket.IO)

- Client uses real `socket.io-client` (`src/shared/realtime/socket.ts`).
- Reconciliation integration (`src/shared/realtime/reconciliation.ts`) validates events with Zod, dedups by `id`, ignores old versions by resource, ignores events for other users, and prevents terminal order regression.
- `nft.updated` invalidates NFT detail/list and cart/quote as needed; `order.updated` invalidates order detail and cart-related state.
- On reconnect, refetch active resources via REST (visible NFTs, cart/quote, pending order). Events are not trusted as the only source.
- MSW Socket.IO binding/transport will be implemented in mock layer; limitations must be documented when selected.

## Session and cart policy (planned)

- Session recoverable after refresh; expiration handled during navigation and checkout with context preservation.
- Cart is available to visitors and merged/preserved on auth. Guest scope uses persisted `guestId`; authenticated scope uses `userId`.
- Order create uses idempotency key persisted per checkout attempt fingerprint; same key+payload recovers same order, different payload conflicts.

## Limitations / deviations

- F1/F2 baseline only: full business flows, mock DB handlers, complete scenarios, visual fidelity, and full E2E/Lighthouse evidence are pending.
- Socket.IO MSW binding compatibility must be validated early; transport limitations will be documented here once selected/implemented.
- Fonts/assets from Figma must be added locally when implementing UI; any substitution will be recorded here.
