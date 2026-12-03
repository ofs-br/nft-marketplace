# Architecture — NFT Marketplace

This document captures implementation decisions and contracts for the challenge. It must be kept up to date as flows are implemented.

## Scope and stack

- **Required stack:** React, TypeScript, TanStack Router, TanStack Query, Axios, REST APIs, Socket.IO, Tailwind CSS, shadcn/ui, MSW, Playwright, Lighthouse.
- **Mock rule:** all simulated behavior is implemented at the network layer (MSW handlers + Socket.IO-compatible mock binding). No mock data/business-rule shortcuts in components, hooks, or Axios.
- **Domain rules:** ETH values are decimal strings; quantities are integers; API quote is the source for final checkout; order creation is idempotent; data is isolated by user/session.

## Design system foundation

- The home marketplace uses independent desktop and mobile composition shells while sharing catalog contracts, TanStack Query data, URL search state and favorite mutations. Desktop exposes Pencil-style collection, price and network filters; mobile follows the Pencil reference with search, tabs, a two-column grid and bottom navigation.
- NFT card imagery is resolved from `src/assets/ntfs/NFT Artwork 01.png` through `NFT Artwork 12.png`. The mock catalog keeps image URLs as transport-safe fallback values, while the UI maps each stable NFT id to its bundled local asset.
- The catalog mock classifies artworks with Pencil-aligned collections/categories and `Ethereum`, `Polygon`, or `Solana` networks. Network filtering is part of the typed URL/API contract, never local component state.

- The Kurio palette replaces the default shadcn zinc/purple tokens in
  `src/app/globals.css`. Semantic names (`background`, `primary`, `muted`,
  `border`, `ring`, and related foreground tokens) remain stable so existing
  primitives do not need a parallel color API.
- Roboto Mono and Inter are loaded from Google Fonts using preconnect links in
  `index.html`. Roboto Mono is the primary interface family; Inter is reserved
  for compact captions.
- `src/shared/ui/text.tsx` exposes the Kurio type scale through
  `tailwind-variants`. It supports display, headline, title, body, label, and
  caption variants plus semantic tones. `asChild` preserves accessible element
  choice when composing links or headings.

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

| Resource        | Operations                                                                    |
| --------------- | ----------------------------------------------------------------------------- |
| Session/account | Signup, login, session, logout, expiration                                    |
| NFTs            | List with search/filters/sort/pagination, detail by id                        |
| Favorites       | List, add, remove                                                             |
| Cart            | Get, add/update/remove items                                                  |
| Quote           | Validate coupon, availability, discount, fees, total (`version`, `expiresAt`) |
| Orders          | Idempotent create, get status/receipt snapshot                                |
| Profile         | Get, update data/avatar, change password                                      |
| Wallets         | List, create, update                                                          |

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
- The mock uses `@mswjs/socket.io-binding` 0.2.0 with MSW's `ws.link` handler. The client uses the real `socket.io-client` package and WebSocket-only transport; polling is disabled because the binding intercepts WebSocket upgrades.
- MSW normalizes the Socket.IO `/socket.io/` prefix before matching the WebSocket URL, so the mock link matches the normalized root URL. REST control handlers publish `nft.updated` and `order.updated` through the same mock registry.
- The binding wrapper does not implement full server parity (including rooms, namespaces, and broadcasting semantics). The mock registry scopes order events by `userId`; tests cover the actual browser client and binding. Reconnect/reconciliation behavior remains planned for later phases.

## Session and cart policy (planned)

- Session recoverable after refresh; expiration handled during navigation and checkout with context preservation.
- Cart is available to visitors and merged/preserved on auth. Guest scope uses persisted `guestId`; authenticated scope uses `userId`.
- Order create uses idempotency key persisted per checkout attempt fingerprint; same key+payload recovers same order, different payload conflicts.

## F2 network mock implementation

- Zod contracts under `src/shared/contracts` are used at REST handler boundaries; mock fixtures provide 12 NFTs and two demo users. Archived/draft NFTs are seeded but hidden from the default catalog listing.
- The in-memory database is persisted in `localStorage` by scenario and schema version. Reset reseeds the chosen scenario, clears timers and request counters, and persists the selected scenario for refresh.
- Scenario selection priority is URL query parameter, stored selection, `VITE_MOCK_SCENARIO`, then `happy-path`. Scenario controls are REST endpoints under `/api/__mock/*`; no visual control panel exists yet.
- `slow-out-of-order` uses deterministic URL-based jitter; `network-flaky` drops every second `GET /api/cart` and returns 503 for every third `GET /api/nfts`. `order-timeout-recovery` drops the first `POST /api/orders` response after saving the pending order so the same idempotency key recovers it.
- REST handlers cover session/account, catalog, favorites, cart/quote, orders, profile, and wallets. Inputs and outputs use the shared Zod contracts; errors use `{ error: { code, message, details? } }`.
- `pnpm test:e2e` builds with `VITE_E2E=on`; this conditionally exposes `connectSocket()` to Playwright only. The app's normal and demo builds do not expose the test harness.

## Limitations / deviations

- F1 and F2 network infrastructure are implemented. Auth UI, full product flows, visual fidelity, full E2E coverage, Lighthouse evidence, and deploy remain pending in later phases.
- Socket.IO mock limitation: only WebSocket transport is supported by the binding path; rooms/namespaces are not modeled. This is sufficient for the current two event types, with user scoping performed in the mock registry.
- Fonts/assets from Figma must be added locally when implementing UI; any substitution will be recorded here.
