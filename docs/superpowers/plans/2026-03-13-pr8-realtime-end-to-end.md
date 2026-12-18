# PR8 Realtime Ponta a Ponta Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Conectar o `socket.io-client` real aos handlers de negócio para `nft.updated` e `order.updated`, com dedupe/versão/regressão-terminal/isolamento por usuário e reconciliação REST no reconnect, mantendo o mock apenas na camada de rede.

**Architecture:** Reaproveitar a fundação existente (`src/shared/realtime/socket.ts`, `src/shared/realtime/reconciliation.ts`, `src/shared/query/invalidation.ts`) e concentrar a orquestração em `src/app/realtime-lifecycle.tsx` (ou hook extraído pequeno se ficar mais claro). O socket continua sendo o cliente real; eventos entram pelo binding MSW + endpoints `/api/__mock/events/*`. O estado remoto continua no TanStack Query: realtime só invalida/refetch/atualiza cache por chave canônica, nunca mantém fonte paralela em componente.

**Tech Stack:** React 19, TypeScript strict, TanStack Query 5, TanStack Router, socket.io-client real, Zod contracts (`src/shared/contracts/events.ts`), MSW + `@mswjs/socket.io-binding`, Vitest, Playwright.

**Spec:** `docs/development-plan.md` (PR8) + `docs/architecture.md` (realtime integration points, PR0/PR7) + `docs/challenge.md` (requisitos 10.1, 12/13 realtime).

## Global Constraints

- Mock apenas na camada de rede (MSW handlers + Socket.IO binding). Proibido mock/regra de negócio em componentes/hooks/Axios.
- Realtime real no app: usar `socket.io-client`; testes E2E de realtime devem exercitar cliente real e endpoints de controle mock (`/api/__mock/events/*`).
- Contratos/valores: ETH = string decimal; qty inteiro; `order.updated` terminal não regride; eventos duplicados/antigos/outro usuário não aplicam efeito.
- TanStack Query é a fonte remota. Realtime dispara invalidação/refetch/atualização de cache por `queryKeys`; sem store paralelo.
- Sem hardcode de height/width/radius/text no Tailwind; usar tokens de `src/app/globals.css` quando houver UI (esperado: mínimo/nenhum).
- Workflow: branch a partir de `develop` atualizado (`feat/pr8-realtime-end-to-end` ou nome equivalente acordado), Conventional Commits, PR para `develop`, sem merge automático.
- Evidência antes de claim: `pnpm lint && pnpm typecheck && pnpm test:unit && pnpm build` e E2E focado dos cenários realtime; suíte E2E relevante quando estável.

## Mapa de arquivos (responsabilidades)

- Modify: `src/app/realtime-lifecycle.tsx` — conectar listeners de negócio, dedupe/state por sessão, reconciliação no `connect/reconnect`, cleanup no unmount/troca de usuário.
- Modify: `src/shared/realtime/reconciliation.ts` — ajustar API só se necessário para suportar reconciliação real (ex.: invalidar `quote.all()` de forma segura, aceitar pendingOrderId/user scope, evitar trabalho redundante); manter validação Zod/dedupe/version/terminal guard.
- Modify: `src/shared/realtime/socket.ts` — apenas se faltar API pequena para lifecycle (ex.: expor socket singleton já existente de forma segura); evitar mudar semântica de auth.
- Modify: `src/shared/query/invalidation.ts` — apenas se PR8 exigir invalidação adicional comprovada (ex.: quote ao confirmar pedido); não duplicar lógica no lifecycle.
- Modify: `src/features/orders/hooks/use-order.ts` (opcional, só se necessário) — manter comportamento atual; preferir reconciliação via invalidação.
- Modify: `src/test/e2e/mock-network.spec.ts` ou novo spec realtime — cobrir `nft.updated`/`order.updated` pelo socket real com asserts de efeito na UI/cache observável.
- Create/Modify: `src/test/e2e/realtime.spec.ts` (recomendado) — cenários PR8 focados e isolados (duplicado/antigo/outro usuário/reconnect/pending order).
- Modify: `docs/architecture.md` — registrar decisões PR8 (handlers conectados, reconciliação reconnect, limpeza de estado no user switch).
- Modify: `docs/development-plan.md` — marcar PR8 com evidência/limites ao final.

## Review Focus (riscos que os testes devem pegar)

1. **Evento duplicado (`event.id` repetido):** não pode reaplicar invalidação/efeito observável (ex.: não piscar estado nem regredir). Teste com mesmo `id` duas vezes.
2. **Versão antiga/fora de ordem por recurso:** evento com `version` menor que o último aplicado deve ser ignorado.
3. **`order.updated` de outro usuário:** mesmo chegando no cliente, não pode alterar pedido/carrinho do usuário atual.
4. **Regressão terminal:** pedido `confirmed/refused` não pode voltar para `pending` por evento tardio/reconexão.
5. **Reconnect após desconexão:** reconcilia NFT visível, cart/quote e pedido pendente via REST (não depender só do evento perdido).

## Pré-flight (antes do Task 1)

- [x] **Step 1: Confirmar baseline verde no branch de trabalho**

Run: `pnpm lint && pnpm typecheck && pnpm test:unit && pnpm build`
Expected: todos passam.

- [x] **Step 2: Criar branch a partir de `develop` atualizado (quando for implementar)**

Run:
```bash
git checkout develop
git pull origin develop
git checkout -b feat/pr8-realtime-end-to-end
```
Expected: branch de trabalho criada a partir de `develop` atualizado.

- [x] **Step 3: Ler referências visuais/contratuais necessárias**

Read: `docs/development-plan.md` (PR8), `docs/architecture.md` (Seção realtime + PR0/PR7), `src/shared/contracts/events.ts`, `src/shared/realtime/reconciliation.ts`, `src/mocks/socket/events.ts`, `src/mocks/handlers/mock-control.ts`.
Expected: nomes de evento/payload/controles confirmados (`nft.updated`, `order.updated`, `/api/__mock/events/nft-updated`, `/api/__mock/events/order-updated`).

### Task 1: Cobrir reconciliação realtime com testes unitários (guards puros)

**Files:**
- Modify: `src/shared/realtime/reconciliation.ts`
- Test: `src/test/unit/realtime-reconciliation.test.ts`

**Interfaces:**
- Consumes: `realtimeEventSchema`, `RealtimeEvent`, `NftUpdatedEvent`, `OrderUpdatedEvent`, `queryKeys`.
- Produces: `createRealtimeState()`, `shouldApplyEvent(event,state,currentUserId)`, `markEventApplied(event,state)`, `applyRealtimeEvent(queryClient, rawEvent, state, currentUserId)`, `reconcileActiveResourcesOnReconnect(...)` com comportamento confiável para PR8.

- [x] **Step 1: Escrever testes unitários que falham para os guards**

```ts
it('ignores duplicate event ids', () => { /* same event twice => second false */ })
it('ignores older version for same resource', () => { /* version 2 then 1 => false */ })
it('ignores order.updated for another user', () => { /* currentUserId diferente */ })
it('does not regress terminal order to pending', async () => { /* cache confirmed + pending event => no invalidate downgrade */ })
it('reconciles active resources on reconnect', async () => { /* invalidates detail/list/cart/quote/order */ })
```

- [x] **Step 2: Rodar teste focado para ver falha/comportamento atual**

Run: `pnpm test:unit -- src/test/unit/realtime-reconciliation.test.ts`
Expected: FAIL para casos ainda não cobertos/ajustes necessários (ou arquivo inexistente antes de criar).

- [x] **Step 3: Implementar ajuste mínimo na reconciliação**

Pontos esperados:
- manter validação Zod e dedupe por `event.id`;
- manter guard de versão por recurso (`nft:${id}` / `order:${id}`);
- manter isolamento por `userId` em `order.updated`;
- preservar terminal (`confirmed/refused`) quando evento incoming é `pending`;
- em reconnect, invalidar `nfts.lists()`, detalhes visíveis, cart do escopo atual, quote (por cart/coupon quando houver; fallback seguro para `quote.all()` quando só houver escopo/cart sem id) e `orders.detail` do pedido pendente.

- [x] **Step 4: Rodar teste focado**

Run: `pnpm test:unit -- src/test/unit/realtime-reconciliation.test.ts`
Expected: PASS.

- [x] **Step 5: Commit**

```bash
git add src/shared/realtime/reconciliation.ts src/test/unit/realtime-reconciliation.test.ts
git commit -m "test(realtime): cover reconciliation guards"
```

### Task 2: Conectar handlers de negócio no lifecycle

**Files:**
- Modify: `src/app/realtime-lifecycle.tsx`
- Modify (se necessário): `src/shared/realtime/socket.ts`
- Read: `src/app/hooks/use-cart-scope.ts`, `src/features/checkout/lib/checkout-storage.ts`, `src/shared/query/keys.ts`

**Interfaces:**
- Consumes: `connectSocket/getSocket/syncSocketAuth`, `applyRealtimeEvent`, `createRealtimeState`, `reconcileActiveResourcesOnReconnect`, `queryKeys.auth.session()`, `getOrCreateGuestId()`, `readCheckoutOrderId(userId)`.
- Produces: efeito colateral controlado: listeners registrados/limpos; estado de realtime resetado em troca de usuário/logout; reconciliação no `connect` (inclui reconnect do socket.io).

- [x] **Step 1: Escrever/ajustar teste de unidade pequeno se houver lógica extraída**

Se a lógica de coleta de "active resources" for extraída para função pura (recomendado para testabilidade), criar `src/test/unit/realtime-active-resources.test.ts` com casos:
```ts
it('collects visible nft detail ids from query cache')
it('prefers current user scope and pending checkout order id')
```

- [x] **Step 2: Rodar teste focado (falha esperada se extraiu helper)**

Run: `pnpm test:unit -- src/test/unit/realtime-active-resources.test.ts`
Expected: FAIL antes da implementação.

- [x] **Step 3: Implementar lifecycle**

Comportamento mínimo:
- criar `state = createRealtimeState()` em `useRef`;
- conectar socket no mount; no cleanup remover listeners e desconectar (mantendo compatibilidade com StrictMode);
- assinar `nft.updated` e `order.updated` => `void applyRealtimeEvent(queryClient, payload, stateRef.current, currentUserId)`;
- assinar `connect` (e/ou primeiro connect) para disparar `reconcileActiveResourcesOnReconnect` com:
  - `nftIds`: ids das queries `queryKeys.nfts.detail(id)` ativas/presentes no cache;
  - `userId`/`guestId`: escopo atual (user autenticado ou guest persistido);
  - `cartId`/`coupon`: do cache `cart.current(scope)` quando existir;
  - `pendingOrderId`: `readCheckoutOrderId(userId)` quando houver usuário.
- ao trocar usuário/logout (`session.user.id` mudou / ficou undefined), resetar `stateRef.current = createRealtimeState()` e garantir `syncSocketAuth()` (já existe); não vazar cache privado (já tratado por logout/401 flows).
- evitar reconciliação duplicada em rajada sem necessidade (guard simples por conexão se preciso).

- [x] **Step 4: Rodar testes unitários focados**

Run: `pnpm test:unit -- src/test/unit/realtime-reconciliation.test.ts src/test/unit/realtime-active-resources.test.ts`
Expected: PASS.

- [x] **Step 5: Commit**

```bash
git add src/app/realtime-lifecycle.tsx src/shared/realtime/reconciliation.ts src/shared/realtime/socket.ts src/test/unit/realtime-active-resources.test.ts
git commit -m "feat(realtime): handle nft and order socket events"
```

### Task 3: E2E realtime ponta a ponta (socket real + mock control)

**Files:**
- Create: `src/test/e2e/realtime.spec.ts`
- Modify (somente se necessário): `src/test/e2e/support/*` helpers
- Read: `src/test/e2e/mock-network.spec.ts`, `src/test/e2e/order-confirmation.spec.ts`

**Interfaces:**
- Consumes: endpoints mock `/api/__mock/reset`, `/api/__mock/events/nft-updated`, `/api/__mock/events/order-updated`; UI real de detalhe/carrinho/checkout/pedido.
- Produces: evidência E2E de que o app reage a eventos socket reais.

- [x] **Step 1: Escrever o spec E2E focado (falhando antes da implementação completa)**

Cenários mínimos do PR8:
```ts
test('updates NFT price/availability on nft.updated')
test('updates pending order to confirmed on order.updated')
test('ignores duplicate and stale nft.updated versions')
test('ignores order.updated for another user')
test('reconciles pending order after reconnect without losing terminal state')
```

Notas de implementação do teste:
- usar `socket.io-client` real só quando necessário para asserção de entrega; preferir efeito na UI. O app já usa cliente real.
- para "evento duplicado/antigo", publicar via endpoint de controle com `id/version` previsíveis quando possível; se o endpoint não aceitar id/version customizado, usar estratégia equivalente: publicar versão mais nova e depois tentar reemitir versão antiga por endpoint de teste dedicado **somente se já existir**. Não inventar mock de negócio fora da rede.
- para "outro usuário", logar como Ava, abrir pedido; publicar evento para pedido de Leo (ou id de usuário diferente) e verificar que UI não muda.
- para reconnect, usar `page.context().setOffline(true/false)` ou `window.__mockHarness.disconnectSocket()/connectSocket()` com evento perdido no meio, depois validar reconciliação via REST/refetch.

- [x] **Step 2: Rodar E2E focado para confirmar falha inicial**

Run: `VITE_E2E=on pnpm exec playwright test src/test/e2e/realtime.spec.ts --project=chromium-desktop`
Expected: FAIL antes do lifecycle conectar handlers/reconciliação.

- [x] **Step 3: Ajustar implementação mínima até o E2E passar**

Possíveis ajustes esperados:
- invalidar quote/cart corretos no reconnect;
- resetar `RealtimeState` ao trocar usuário;
- garantir que `applyRealtimeEvent` rode para eventos recebidos após reconnect.

- [x] **Step 4: Rodar E2E focado**

Run: `VITE_E2E=on pnpm exec playwright test src/test/e2e/realtime.spec.ts --project=chromium-desktop`
Expected: PASS.

- [x] **Step 5: Rodar regressões realtime vizinhas**

Run: `VITE_E2E=on pnpm exec playwright test src/test/e2e/mock-network.spec.ts src/test/e2e/order-confirmation.spec.ts --project=chromium-desktop`
Expected: PASS.

- [x] **Step 6: Commit**

```bash
git add src/test/e2e/realtime.spec.ts src/test/e2e/mock-network.spec.ts src/app/realtime-lifecycle.tsx src/shared/realtime/reconciliation.ts
git commit -m "test(e2e): cover realtime order and nft updates"
```

### Task 4: Documentação e evidência do PR

**Files:**
- Modify: `docs/architecture.md`
- Modify: `docs/development-plan.md`

- [x] **Step 1: Atualizar arquitetura**

Registrar em seção PR8:
- onde listeners são registrados/limpos (`RealtimeLifecycle`);
- como auth é sincronizada;
- quais eventos aplicam quais invalidações;
- regra de dedupe/version/terminal/outro usuário;
- reconciliação no reconnect (NFTs visíveis, cart/quote, pending order);
- reset de estado no logout/troca de usuário.

- [x] **Step 2: Atualizar plano**

Marcar PR8 checkboxes com evidência real (comandos, testes, PR/branch). Não marcar E2E completo do PR10 como feito se não rodou.

- [x] **Step 3: Rodar verificação final**

Run: `pnpm lint && pnpm typecheck && pnpm test:unit && pnpm build`
Expected: PASS.

Run (focado realtime): `VITE_E2E=on pnpm exec playwright test src/test/e2e/realtime.spec.ts src/test/e2e/mock-network.spec.ts src/test/e2e/order-confirmation.spec.ts --project=chromium-desktop`
Expected: PASS.

- [x] **Step 4: Commit docs/evidência**

```bash
git add docs/architecture.md docs/development-plan.md
git commit -m "docs(realtime): record pr8 realtime decisions"
```

## Critério de aceite (PR8)

- [x] `RealtimeLifecycle` conecta socket após app ready e mantém auth sincronizada.
- [x] `nft.updated` invalida caches de detalhe/lista/cart/quote afetados.
- [x] `order.updated` atualiza pedido e invalida cart quando confirmado.
- [x] Eventos duplicados/antigos/outro usuário/terminal-regression são ignorados.
- [x] Reconnect reconcila NFTs visíveis, cart/quote e pedido pendente via REST.
- [x] Logout/troca de usuário limpa estado realtime e caches privados sem vazar dados.
- [x] E2E realtime passa com `socket.io-client` real + endpoints mock.

## Riscos / decisões a confirmar durante implementação

- **Escopo do E2E no PR8 vs PR10:** PR8 deve entregar evidência realtime ponta a ponta (focada). Os cenários obrigatórios #9/#10 completos e polidos permanecem na matriz do PR10; evitar duplicação frágil, mas garantir cobertura do requisito.
- **Fonte do pending order no reconnect:** usar `readCheckoutOrderId(userId)` (já existe). Se não houver pedido pendente, não reconciliar order.
- **Quote no reconnect:** se só houver `cart.current` sem `cartId` carregado, invalidar `quote.all()` é fallback seguro; com `cartId/coupon` conhecidos, invalidar chave específica.
- **Sem UI nova:** PR8 não deve alterar layout; qualquer feedback visual já existente (refetch/polling/toasts) permanece.
- **Ambiente local sem browser Playwright:** registrar bloqueio com evidência se ocorrer; não inventar resultado.

## Evidência de execução (concluído)

- **Status:** concluído em 2026-03-13 (todas as tarefas/checklists marcadas).
- **Branch:** `feat/pr8-realtime-end-to-end` (base `develop` atualizada).
- **Commit/PR:** commit combinado `3a21b86` (`feat(realtime): handle nft and order socket updates`), PR #10 para `develop` (merge pendente de revisão humana/squash).
- **Arquivos principais:** `src/app/realtime-lifecycle.tsx`, `src/shared/realtime/reconciliation.ts`, `src/shared/realtime/active-resources.ts`, `src/test/unit/realtime-reconciliation.test.ts`, `src/test/unit/realtime-active-resources.test.ts`, `src/test/e2e/realtime.spec.ts`, `docs/architecture.md`, `docs/development-plan.md`.
- **Validação verde:** `pnpm lint`; `pnpm typecheck`; `pnpm test:unit` (23 files, 121 tests); `pnpm build`; `VITE_E2E=on pnpm exec playwright test src/test/e2e/realtime.spec.ts src/test/e2e/mock-network.spec.ts src/test/e2e/order-confirmation.spec.ts --project=chromium-desktop` (18 passed).
- **Ressalvas de processo (sem lacuna funcional):** o plano sugeria commits por task; execução foi consolidada em um commit único. Os passos de "ver falha antes da implementação" foram exercitados durante o desenvolvimento (ex.: ajuste do fallback de quote no reconnect), mas não ficaram registrados como commits separados. O guard de duplicado/versão de `nft.updated` está coberto por teste unitário; o E2E focado cobre efeito ponta a ponta (NFT update, order update, outro usuário, reconnect sem regressão terminal). Consolidação/polimento dos cenários obrigatórios #9/#10 permanece no PR10 conforme plano.
