# Plano Operacional de Desenvolvimento — NFT Marketplace (Kurio)

> **Modo:** planejamento apenas (sem implementação).  
> **Base:** `docs/challenge.md` (fonte de requisitos), `docs/architecture.md`, `README.md`, `AGENTS.md`, código atual em `src/`.  
> **Decisões do usuário:** plano primeiro; cobrir **todas as telas** antes de aprofundar testes/Lighthouse; deploy na **Vercel**; implementar exatamente o que o enunciado pede.  
> **Design da aplicação (fonte visual):** o design está em `docs/design-system/` — referência principal em `docs/design-system/ntfs.pen` (Pencil) e assets em `docs/design-system/ntfs-assets/`. Antes de cada módulo de UI, consultar esses arquivos para layout, composição, estados e tokens visuais; a implementação deve seguir esse design com fidelidade, usando o design system Kurio/tokens do projeto (`src/app/globals.css`) e registrando qualquer desvio necessário em `docs/architecture.md`.

## 1) DoD global (critério de pronto)

- Fluxos completos: catálogo → detalhe → carrinho → checkout → confirmação; cadastro/login/logout/sessão; perfil; carteiras.
- Regras de domínio: ETH = string decimal; qty = inteiro; cotação da API é final; pedido idempotente; isolamento por usuário/sessão.
- Mocking apenas na rede: MSW handlers + Socket.IO binding; zero mock/regra de negócio em componentes/hooks/Axios.
- Realtime real: `socket.io-client` consumindo `nft.updated` e `order.updated` (id/resource/version, dedupe, ignorar antigo/outro usuário, sem regredir terminal, reconciliação REST no reconnect).
- Qualidade: `pnpm lint`, `pnpm typecheck`, `pnpm test:unit`, `pnpm build`, `pnpm test:e2e`, `pnpm lighthouse` reproduzíveis em checkout limpo.
- Entrega: Vercel pública com SPA rewrite, `VITE_MSW=on`, mocks/realtime ativos; README + ARCHITECTURE atualizados.

## 2) Estado atual (baseline)

| Área | Estado | Evidência chave | Gap |
|---|---|---|---|
| F1/F2 base + mocks | ✅ | `src/shared/contracts/*`, `src/shared/api/*`, `src/mocks/**`, `src/shared/query/*` | — |
| Auth F3 | ✅ | `src/features/auth/**`, rotas login/signup, guards, `session-expiry-bridge.tsx` | OAuth social (fora do escopo) |
| Catálogo F4 | ✅ | `src/routes/index.tsx`, `features/catalog/*`, `use-catalog.ts` | E2E histórico/out-of-order fica no PR10 |
| Detalhe | ✅ | `src/routes/nfts/$nftId.tsx`, `features/nft-detail/*` | contrato sem reviews (não exposto) |
| Carrinho | 🟡 | `src/routes/cart.tsx`, `src/features/cart/*`, `src/test/e2e/cart.spec.ts` | E2E cupom válido/refresh/merge e realtime (PR8) |
| Checkout | ❌ UI | `src/routes/checkout.tsx` placeholder; orders/quote prontos | formulário/revalidação/idempotência/timeout |
| Confirmação | ❌ UI | `src/routes/orders/$orderId.tsx` placeholder | estados/recibo/snapshot/recuperação |
| Perfil/Carteiras | ✅ | `src/features/account/*`, `src/features/profile/*`, `src/features/wallets/*`, rotas `/profile` e `/wallets`, E2E `account.spec.ts` | promoção/exclusão de carteira e fluxo completo de segurança ficam nos PRs seguintes |
| Realtime app | 🟡 | `src/shared/realtime/*` + `realtime-lifecycle.tsx`; binding validado em E2E | handlers de negócio/reconnect/cleanup |
| E2E/Lighthouse/Deploy | 🟡 | 7 specs / 77 testes verdes + 1 skip mobile-only; `lighthouse/run.mjs` | 12 cenários, visuais, Lighthouse, Vercel |

## 3) Sequência de PRs (telas primeiro, depois E2E profundo/Lighthouse)

> Cada PR deve ser mergeável, com docs atualizadas quando aplicável. Não avançar com PR quebrado.

| PR | Escopo (telas/fluxo) | Dependência | Saída mínima |
|---|---|---|---|
| PR0 | Base técnica | - | guestId, idempotência, 401 handling, realtime provider lifecycle, `vercel.json`, higiene fixtures |
| PR1 | Shell + design system | PR0 | header/nav/mobile, estados auth/cart, componentes compartilhados, tokens/skeleton pattern |
| PR2 | Catálogo/Home completo | PR1 | busca/filtros/ordem/paginação URL+histórico, empty/erro/skeleton, mobile/desktop |
| PR3 | Detalhe NFT | PR2 | galeria/edição/qty/favorito/add-to-cart/404/indisponível |
| PR4 | Carrinho | PR3 | itens/qty/remoção/cupom/resumo API/persistência/merge |
| PR5 | Perfil + Carteiras | PR1 | dados/avatar/senha + carteiras CRUD/principal-secundária (protegido) |
| PR6 | Checkout | PR4,PR5 | form comprador, carteira/rede, revisão, revalidação quote, submit idempotente, pending/erros |
| PR7 | Confirmação/Recibo | PR6 | status pending/confirmed/refused, snapshot, tx ref, recuperação refresh/reconnect |
| PR8 | Realtime ponta a ponta | PR2-PR7 | `nft.updated`/`order.updated` conectados, dedupe/versão/terminal, reconciliação REST |
| PR9 | A11y + responsividade + fidelidade | PR2-PR8 | 390/768/1440, teclado/foco, aria, reduced-motion, tokens limpos |
| PR10 | E2E Playwright + visual | PR9 | 12 cenários obrigatórios + 4 visuais + traces/report |
| PR11 | Lighthouse + deploy Vercel + docs finais | PR10 | 3 runs/page/profile, mediana, artifacts, URL pública, README/ARCHITECTURE |

## 4) Checklist operacional por PR

### PR0 — Base técnica
- [x] Adicionar/confirmar `guestId` persistido (`shared/lib/storage`) e enviado em cart/quote requests; alinhar mock (`mocks/lib/request.ts`/cart services).
- [x] Implementar `getOrCreateIdempotencyKey(scope)` por tentativa de checkout (fingerprint payload: quoteVersion/cartId/coupon/wallet).
- [x] Centralizar tratamento de `ApiError`: 401 limpa sessão e preserva redirect seguro; 409/validation exibíveis por campo; timeout/transient com retry seguro.
- [x] Criar provider/hook de realtime lifecycle (`connectSocket`, auth sync, disconnect/cleanup) montado no app; sem subscription de negócio ainda.
- [x] Remover dependências de `/assets/mock/*` em UI/fixtures (usar `src/assets`/mapeamento local); corrigir avatars/galerias.
- [x] Adicionar `vercel.json` (SPA rewrite) e vars no README.
- [x] Docs: atualizar `docs/architecture.md` (guest scope, idempotency policy, realtime lifecycle).
- **Checks:** `pnpm lint && pnpm typecheck && pnpm test:unit && pnpm build`.
- **Aceite:** refresh/deep-link local ok; guest cart estável; sem mock fora da rede.

### PR1 — Shell + design system
- [x] Consultar `docs/design-system/ntfs.pen` (e `docs/design-system/ntfs-assets/`); mapear componentes/estados para tokens existentes (`globals.css`).
- [x] Header: navegação coerente, estado auth, ação entrar/sair, contador de carrinho real, busca desktop (entrada para catálogo).
- [x] Mobile nav: links reais (home/cart/profile/login), sem botão morto enganoso.
- [x] Componentes compartilhados: empty/error/skeleton, campo de formulário, confirm dialog/drawer com focus trap/restore.
- [x] Padronizar toasts/`aria-live` para sucesso/erro.
- [x] Revisar tokens proibidos (height/width/radius/text hardcoded).
- [x] Footer desktop: componente separado em `src/components/shared/footer.tsx`, tokens em `globals.css`, renderizado em todas as páginas Desktop via `__root.tsx` (`hidden lg:block`). (branch `feat/footer`, #6)
- **Checks:** lint/typecheck/unit/build + smoke manual 390/768/1440.
- **Aceite:** shell responsivo sem overflow; foco visível; sem links quebrados.

### PR2 — Catálogo/Home
- [x] URL state completo: `q,categories,collections,networks,status,priceMin,priceMax,sort,page,pageSize`.
- [x] Busca desktop + mobile; filtros combináveis; mudança reseta página.
- [x] Paginação funcional desktop/mobile.
- [x] Loading skeleton/shimmer, empty, erro+retry, atualização em background.
- [ ] Cancelar requests obsoletas (`AbortSignal`) — implementado; falta validar o cenário `slow-out-of-order` e histórico/back-forward em E2E (PR10).
- [x] Favoritos no card: otimista + rollback + redirect login preservando retorno.
- **Checks:** unit de schema/normalização + E2E smoke catálogo.
- **Aceite:** refresh/back/forward restaura estado; API recebe params normalizados.

### PR3 — Detalhe NFT
- [x] Rota `/nfts/$nftId` com query por id (`getNftDetail`).
- [x] Galeria, dados, preço ETH string, disponibilidade, seleção de edição, quantidade com limites.
- [x] CTA add-to-cart/comprar (usa cart mutation + feedback).
- [x] Favorito no detalhe.
- [x] 404/recurso inexistente, edição indisponível, falha rede + retry.
- [x] Skeleton sem CLS.
- **Checks:** unit (qty/limits) + E2E acesso direto/404.
- **Aceite:** deep-link ok; não permite compra inválida.

### PR4 — Carrinho
- [x] `useCart`/`useCartQuote` por escopo (guest/user) com TanStack Query e `AbortSignal`.
- [x] UI itens: editar qty, remover imediato + toast, preço/total por linha.
- [x] Cupom aplicar/remover + erro de validação (`couponCode`) exibido no campo.
- [x] Resumo da quote: subtotal, desconto, taxa de rede, total (fonte: API quote).
- [x] Persistência/merge base: escopo guest/user + invalidação/refetch; merge guest no mock no login/signup. (falta E2E dedicado refresh/login merge)
- [ ] Atualizar com `nft.updated` (marcar quote stale, pedir recotação) — depende handlers PR8; UI já refaz fetch por invalidação.
- **Checks:** lint/typecheck/unit/build + E2E smoke carrinho (qty/cupom inválido/remoção). Pendente: E2E cupom válido/persistência/merge-login.
- **Aceite parcial:** totais batem com API; fluxos principais no UI; cenários E2E completos ficam para PR10.

### PR5 — Perfil + Carteiras
- [x] Perfil: GET/PUT dados, avatar, validação, erros por campo.
- [x] Senha: alteração segura (sem expor senha), mensagens de erro.
- [x] Carteiras: listar/criar/editar, principal/secundária, rede/endereço validados.
- [x] Rotas protegidas + 401 handling.
- [x] Loading/empty/error/skeleton; persistência pós-refresh.
- **Checks:** unit schemas + E2E perfil/carteiras/validação.
- **Aceite:** alterações persistem; isolamento por usuário.
- **Evidências:** `src/features/account/*` (sidebar/abas/layout), `src/features/profile/*` (form/senha/avatar), `src/features/wallets/*` (form principal/secundária), contratos `src/shared/contracts/profile.ts`/`wallets.ts`, mocks `src/mocks/services/profile.ts`/`wallets.ts` e seeds (`MOCK_SCHEMA_VERSION=5`). Testes: `src/test/unit/profile-schema.test.ts`, `src/test/unit/wallet-schema.test.ts`, `src/test/e2e/account.spec.ts` (6 cenários em desktop e mobile), `mock-network.spec.ts`/`login.spec.ts` ajustados. `pnpm lint`, `pnpm typecheck`, `pnpm test:unit` (81) e `pnpm build` verdes; suíte E2E completa com 77 testes verdes + 1 skip mobile-only.
- **Limites:** a UI não promove/exclui carteira nem lista múltiplas secundárias; o fluxo "Esqueceu a senha"/segurança avançada permanece fora desta PR. O design Pencil de carteiras foi seguido (form principal + secundária vazia), com o desvio registrado em `docs/architecture.md`.

### PR6 — Checkout
- [x] Form comprador (RHF+Zod) + validação.
- [x] Selecionar carteira cadastrada/rede; simular conectar/recusar/desconectar.
- [x] Revisão antes do envio.
- [x] Obter/revalidar quote antes de confirmar (versão/expiração/fingerprint).
- [x] Mudança de preço/disponibilidade/cupom/taxa/total => bloquear e exigir nova confirmação.
- [x] Submit idempotente (`Idempotency-Key`); desabilitar durante envio; tratar clique repetido.
- [x] Tratar timeout: recuperar mesmo pedido pela mesma tentativa/chave.
- **Checks:** lint/typecheck/unit/build + E2E `checkout.spec.ts` (compra confirmada, recusado+retry, timeout-recovery) e `login.spec.ts` (redirect mobile preservado).
- **Aceite:** nenhum pedido duplicado; quote stale não confirma; recuperação por mesma chave no timeout.
- **Evidências:** branch `feat/pr06-checkout` (PR pendente). `src/routes/checkout.tsx`, `src/features/checkout/**` (form, wallet section, summary/confirmation, submit+tracking+connection hooks, quote-compare/errors/storage/schema), `src/routes/__root.tsx` (checkout header-desktop-only), `src/routes/login.tsx` (redirect interno preservado no mobile), `src/shared/api/orders-client.ts` (`getCheckoutIdempotencyKey`). Unit: `checkout-schema.test.ts`, `checkout-quote-compare.test.ts`, `checkout-errors.test.ts` (100 testes no total). E2E: `src/test/e2e/checkout.spec.ts` (6 cenários desktop+mobile), `src/test/e2e/login.spec.ts` atualizado. `pnpm lint`, `pnpm typecheck`, `pnpm test:unit`, `pnpm build` e Playwright checkout/login verdes.
- **Limites/desvios:** no PR6 a confirmação era inline em `/checkout` (sem etapa de review separada); no PR7 passou a ser canônica em `/orders/$orderId`. Ajuste visual no formulário desktop: borda `1px solid var(--outline)` (#3f2319), controles e sufixo `.eth` com 40px de altura, textarea com largura até 414px e altura 180px (Pencil: 350×152px) para evitar campo pequeno/scroll vertical; detalhe em `docs/architecture.md`. No mobile a seleção de provider é simulada (dialog conectar/recusar, endereço determinístico só para a compra); no desktop o modo “Usar outra carteira?” permite endereço manual validado por rede. A revalidação compara campos monetários/itens (não apenas `version`, pois o mock incrementa versão a cada POST).

### PR7 — Confirmação/Recibo
- [x] Rota `/orders/$orderId` com fetch por id.
- [x] Estados: pending/confirmed/refused com UI e polling/refetch.
- [x] Recibo snapshot imutável (itens, qty, preços, desconto, taxa, total, tx ref, link simulado).
- [x] Confirmado: remover apenas itens/quantidades comprados; carrinho restante preservado.
- [x] Pendente: recuperar após refresh/reconexão.
- [x] Acesso negado/outro usuário/404 tratados.
- **Checks:** lint/typecheck/unit/build + E2E `checkout.spec.ts` e `order-confirmation.spec.ts` (desktop+mobile).
- **Aceite:** terminal não regride; snapshot não muda.
- **Evidências:** branch `feat/pr07-order-confirmation` (PR pendente). Confirmação canônica em `/orders/$orderId` (opção 2.A aprovada): `src/routes/orders/$orderId.tsx`, `src/features/orders/**` (página, recibo, estados, hook de polling e helpers puros), `src/features/checkout/hooks/use-order-redirect.ts` e ajuste do submit para navegar para o pedido. Tokens semânticos novos em `globals.css` (`order-receipt-*`). Unit: `src/test/unit/order-format.test.ts`, `src/test/unit/order-status.test.ts`. E2E: `src/test/e2e/checkout.spec.ts` ajustado e `src/test/e2e/order-confirmation.spec.ts` novo (snapshot, polling/refresh com cenário `payment-pending`, carrinho parcial preservado, refused+retry, 404, 403 outro usuário). `pnpm lint`, `pnpm typecheck`, `pnpm test:unit` (107) e `pnpm build` verdes; Playwright checkout/order verdes em desktop e mobile.
- **Limites/desvios:** recibo segue `docs/design-system/recibo.html` (modal confirmed); pending/refused/404/403 usam o mesmo shell/cores/tokens, sem design próprio. O link “Ver no Etherscan” aponta para `txRef` simulado; “ID do token” é derivado do `nftId` (contrato não expõe token id). Realtime de negócio (PR8) permanece fora: a recuperação usa REST/polling/refetch; mobile é adaptação responsiva do modal desktop.

### PR8 — Realtime ponta a ponta
- [x] Conectar socket após app ready; `session.authenticate` com token atual.
- [x] Handler `nft.updated`: invalidar detail/list/cart/quote afetados.
- [x] Handler `order.updated`: atualizar order detail; invalidar cart quando confirmado.
- [x] Dedupe `event.id`; guard versão por recurso; ignorar outro `userId`; ignorar stale/terminal regression.
- [x] `reconnect`: reconciliar NFTs visíveis, cart/quote, pending order via REST.
- [x] Logout/troca usuário: limpar listeners, auth socket, caches privados.
- **Checks:** `pnpm lint && pnpm typecheck && pnpm test:unit && pnpm build`; E2E focado realtime `src/test/e2e/realtime.spec.ts` + regressão `mock-network.spec.ts`/`order-confirmation.spec.ts` (Chromium desktop, `VITE_E2E=on`).
- **Aceite:** cenários realtime focados passam (socket real + endpoints mock). Consolidação dos obrigatórios #9/#10 completos/polidos fica no PR10.
- **Evidências:** branch `feat/pr8-realtime-end-to-end`. `src/app/realtime-lifecycle.tsx` registra listeners `nft.updated`/`order.updated`, aplica `applyRealtimeEvent` (validação Zod, dedupe por `event.id`, guard de versão por recurso, ignore de outro `userId`, sem regressão terminal) e reconcilia no `connect/reconnect` via REST (`nfts.detail` visíveis em cache, `nfts.list`, `cart.current` do escopo, `quote` atual/fallback `quote.all`, `orders.detail` pendente por `readCheckoutOrderId`). Troca de usuário/expiração reseta estado realtime e ressincroniza auth; logout/401 continuam limpando caches privados. Testes: `src/test/unit/realtime-reconciliation.test.ts`, `src/test/unit/realtime-active-resources.test.ts`, `src/test/e2e/realtime.spec.ts` (4 passed). Verificação: `pnpm lint`, `pnpm typecheck`, `pnpm test:unit` (23 files/121 tests), `pnpm build` verdes; Playwright focado realtime+regressões verdes (18 passed).
- **Limites/desvios:** reconciliação usa invalidação TanStack Query (refetch REST) em vez de patchar payload no cache; isso é seguro e evita fonte paralela. E2E cobre efeitos ponta a ponta focados; cenários obrigatórios #9/#10 da matriz serão fechados/polidos no PR10.

### PR9 — A11y/responsividade/fidelidade
- [x] Passar teclado em todas as telas (incl. dialogs/drawers/selects/tabs).
- [x] Labels/erros associados; `aria-live` para status de compra/realtime.
- [x] Contraste/estados não só por cor.
- [x] 390/768/1440 sem overflow.
- [x] Skeletons estáveis em catálogo, detalhe, resumo do carrinho e telas protegidas com loading.
- [x] `prefers-reduced-motion` para shimmer/transições.
- [x] Remover hardcodes proibidos.
- **Checks:** lint a11y, E2E teclado/foco, revisão manual.
- **Aceite:** sem bloqueios WCAG óbvios.
- **Evidências:** branch `feat/9-a11y-responsividade-fidelidade` (PR #11, commits `5cba346`, `1fca0ee`, `8c97e70`, `d9e4c2e` + fechamento). Spec dedicado `src/test/e2e/accessibility.spec.ts` (14 casos, desktop e mobile) cobre skip link, `lang`, tabs com setas/Home/End (incl. sort fora das abas), foco visível em controle nativo, `h1`, reduced motion, overflow em 390/768/1440, skeleton mobile, foco em dialog, `aria-describedby`/`role=alert` e live region; `src/test/unit/contrast.test.ts` (9 casos) trava o contraste dos tokens e do indicador de foco. Verificações: `pnpm lint`, `pnpm typecheck`, `pnpm test:unit` (24 arquivos/130 testes), `pnpm build` e `pnpm test:e2e` (131 passed, 1 skipped) verdes; varredura estática de hardcodes sem resultados. Os 2 itens que já vinham marcados foram revalidados: reduced motion agora cobre autoplay/scroll além do shimmer, e o último `py-[10px]` virou token `--spacing-cta-py`.
- **Limites/desvios:** `workers: 2` em `playwright.config.ts` estabiliza a suíte (com workers ilimitados, os cenários de pedido estouravam timeout por contenção de CPU); seletores ambíguos pré-existentes em `catalog.spec.ts`/`signup.spec.ts` foram escopados; `CatalogTabs` permanece custom (sem painéis) e nenhuma correção de overflow foi necessária nas rotas auditadas. PR10/PR11 permanecem com os 12 cenários/visuais e Lighthouse/deploy.

### PR10 — E2E completo + visual
- [ ] Implementar os 12 cenários obrigatórios (ver matriz abaixo).
- [ ] Regressão visual: início, detalhe, carrinho, pagamento.
- [ ] Estado isolado por teste (`reset` cenário/DB/storage).
- [ ] Controlar clock/latência/eventos.
- [ ] HTML report + traces em falha.
- **Checks:** `pnpm test:e2e`.
- **Aceite:** suíte verde em Chromium desktop/mobile.

### PR11 — Lighthouse + Vercel + docs
- [ ] Corrigir `lighthouse/run.mjs` (detalhe para `nft_01`).
- [ ] 3 runs por página/perfil (home, detalhe; mobile/desktop), reportar mediana.
- [ ] Otimizar LCP/CLS/TBT sem esconder funcionalidade.
- [ ] Versionar config e registrar resultados/ambiente/versões.
- [ ] Vercel: deploy público, SPA rewrite, envs, mocks/realtime ativos.
- [ ] Atualizar README/ARCHITECTURE.
- **Checks:** `pnpm lighthouse` + smoke na URL pública.
- **Aceite:** metas atingidas ou justificadas com evidência.

## 5) Matriz requisito → evidência/teste

| Requisito (challenge) | Implementação alvo | Tipo de evidência | PR |
|---|---|---|---|
| Catálogo: busca/filtros/ordem/paginação na URL + refresh/histórico | `catalogSearchSchema`, route search, query keys | E2E #1 + manual deep-link | PR2 |
| Filtros combináveis; filtro reseta paginação | `normalizeCatalogSearch` + handlers | E2E #1 + unit schema | PR2 |
| Respostas fora de ordem / falhas / vazio | `AbortSignal`, estados UI, cenário `slow-out-of-order` | E2E #1/#12 + manual cenário | PR2/PR10 |
| Detalhe: acesso direto, 404, edição indisponível, limite qty | `/nfts/$nftId`, query detail | E2E #2 | PR3 |
| Favoritos persistem para autenticado; falha/rollback | `useFavorites` otimista | E2E #4 | PR2/PR3/PR10 |
| Carrinho: add/alterar/remover; disponibilidade; persistir; merge visitante | cart services/hooks | E2E #5 | PR4 |
| Cupom + totais coerentes com API | quote endpoint/UI | E2E #5 | PR4 |
| Alteração preço/disponibilidade refletida no carrinho | `nft.updated` + quote stale | E2E #9 | PR4/PR8 |
| Checkout: validar campos; carteira/rede; conectar/recusar/desconectar | checkout form + UI state | E2E #6/#7/#11 | PR6 |
| Revalidar quote antes de confirmar; mudança exige nova confirmação | quote version/expiry/fingerprint | E2E #6/#9 | PR6 |
| Idempotência; clique repetido/timeout recupera mesmo pedido | `Idempotency-Key` + order recovery | E2E #7 | PR0/PR6 |
| Pedido pendente/confirmado/recusado; recuperação refresh/reconnect | order page + `order.updated` + REST reconcile | E2E #7/#10 | PR7/PR8 |
| Confirmação só quando confirmado; snapshot imutável | order UI snapshot | E2E #6/#7 | PR7 |
| Após confirmação remove só itens comprados | order/cart reconciliation | E2E #6 | PR6/PR7 |
| Auth: cadastro/login/logout/sessão/expiração/redirect | auth routes + guards | E2E #3 | PR0/PR1/PR5 |
| Perfil avatar/senha; carteiras; erros de validação | profile/wallets forms + API | E2E #8 | PR5 |
| A11y teclado/foco/semântica/labels/erro | componentes + dialogs/drawers | E2E #11 + manual | PR9 |
| Skeleton shimmer + reduced motion + sem CLS | skeleton components/tokens | E2E #12 + Lighthouse | PR1/PR9 |
| Realtime: `nft.updated`/`order.updated` com id/version; duplicado/antigo; outro usuário | reconciliation + socket registry | E2E #9/#10 | PR8 |
| Regressão visual: início/detalhe/carrinho/pagamento | Playwright snapshots | E2E visual | PR10 |
| Lighthouse home/detalhe, mobile/desktop, 3x mediana | `lighthouse/run.mjs` + reports | Lighthouse artifacts | PR11 |
| Deploy Vercel público, SPA rewrite, mocks ativos | `vercel.json`, envs, URL | smoke público | PR11 |

## 6) Matriz dos 12 cenários E2E obrigatórios (cobertura)

| # | Cenário obrigatório | Spec sugerida | Setup de cenário/mock |
|---|---|---|---|
| 1 | Busca, filtros combinados, ordenação, paginação e restauração pelo histórico | `catalog.spec.ts` | `happy-path` + relógio/latência controlada |
| 2 | Acesso direto ao detalhe e recurso inexistente | `nft-detail.spec.ts` | `happy-path` |
| 3 | Cadastro, login, expiração de sessão, logout e troca de usuário | `auth.spec.ts` | `signup-conflict`/`session-expired` + control expire |
| 4 | Favoritos, incluindo falha de mutation e recuperação do estado | `favorites.spec.ts` | falha injetada por handler/controle |
| 5 | Carrinho, quantidades, remoção, cupom e persistência após refresh/login | `cart.spec.ts` | `coupon-invalid` + `happy-path` |
| 6 | Compra completa, do catálogo ao recibo confirmado | `checkout-success.spec.ts` | `payment-confirmed` |
| 7 | Falha de pagamento, clique repetido e timeout com recuperação do mesmo pedido | `checkout-failure-recovery.spec.ts` | `payment-refused`, `order-timeout-recovery` |
| 8 | Edição de perfil, avatar, senha e carteiras, com erros de validação | `account.spec.ts` | `happy-path` + validation/conflict |
| 9 | Alteração de preço/disponibilidade via Socket.IO durante o checkout | `realtime-checkout.spec.ts` | `price-changed` + `/__mock/events/nft-updated` |
| 10 | Eventos duplicados ou antigos, desconexão e retomada de pedido pendente | `realtime-reconnect.spec.ts` | evento manual duplicado/versão antiga + disconnect |
| 11 | Navegação por teclado, foco de diálogos e validação de formulários | `accessibility.spec.ts` | `happy-path` |
| 12 | Skeletons durante carregamento lento, feedback de falha e recuperação após nova tentativa | `loading-resilience.spec.ts` | `slow-out-of-order`/`network-flaky` |

## 7) Detalhamento por fluxo (contratos, mock, cache, realtime, aceite)

### F1 Catálogo/Home
- **Rotas:** `/` (search schema).
- **Contratos:** `CatalogSearch`, `CatalogListResponse`, `CatalogFacetsResponse`, `NftSummary`.
- **REST:** `GET /api/nfts`, `GET /api/catalog/facets`.
- **Cenários:** `happy-path`, `empty`, `slow-out-of-order`, `network-flaky`.
- **Query keys:** `nfts.list(normalizedSearch)`, `['catalog','facets']` (avaliar mover para key factory).
- **UI/UX:** busca, filtros combináveis, ordenação, paginação, empty/erro/retry, skeleton estável.
- **Aceite:** URL restaura estado; filtro reseta page; sem out-of-order.

### F2 Detalhe NFT
- **Rota:** `/nfts/$nftId`.
- **Contratos:** `NftDetail`, `NftEdition`.
- **REST:** `GET /api/nfts/:nftId`.
- **Cenários:** `happy-path`, `price-changed` (para indisponível/preço), not-found.
- **Realtime:** `nft.updated` invalida detail/list.
- **Cache:** `nfts.detail(id)`.
- **Aceite:** deep-link/404; edição/qty válidas; favoritos e add-to-cart.

### F3 Favoritos
- **REST:** `GET/POST/DELETE /api/favorites*` (conforme contrato existente).
- **Cache:** `favorites.list(userId)`; invalidar detail/list conforme necessário.
- **UX:** otimista + rollback; requer auth.
- **Aceite:** falha reverte estado; persiste por usuário.

### F4 Carrinho + Cotação
- **Rota:** `/cart` (pública).
- **Contratos:** `Cart`, `CartItem`, `Quote`.
- **REST:** `GET /api/cart`, `POST/PATCH/DELETE /api/cart/items*`, `POST /api/cart/quote`.
- **Cenários:** `coupon-invalid`, `price-changed`, `network-flaky`.
- **Cache:** `cart.current(scope)`, `quote.current(cartId,coupon)`.
- **Realtime:** `nft.updated` => invalidar cart/quote e sinalizar stale.
- **Regra:** guest cart preservado ao login (merge no mock + refetch no cliente).
- **Aceite:** totais da API; cupom inválido; persistência; qty/estoque respeitados.

### F5 Checkout + Pedido
- **Rotas:** `/checkout` (protegida), `/orders/$orderId` (protegida).
- **Contratos:** `CreateOrderRequest`, `Order`, `OrderStatus`, `Quote`.
- **REST:** `POST /api/cart/quote`, `POST /api/orders` (Idempotency-Key), `GET /api/orders/:id`.
- **Cenários:** `payment-confirmed`, `payment-refused`, `order-timeout-recovery`, `session-expired`, `price-changed`.
- **Realtime:** `order.updated`; reconciliação REST em reconnect.
- **Cache:** `orders.detail(userId,orderId)`, cart/quote.
- **Regras:** revalidar antes de confirmar; stale exige nova confirmação; idempotência; terminal não regride.
- **Aceite:** sucesso/recusa/timeout/pending recuperável; sem duplicidade.

### F6 Auth/Sessão
- **Rotas:** `/login`, `/signup`, guard em rotas privadas.
- **REST:** signup/login/session/logout/expire control.
- **Cenários:** `signup-conflict`, `session-expired`.
- **Cache:** `auth.session()`; limpar privado no logout/troca.
- **Aceite:** refresh mantém sessão; expiração preserva contexto; redirect seguro.

### F7 Perfil
- **Rota:** `/profile` protegida.
- **REST:** `GET/PUT /api/profile`, alteração de senha.
- **Cache:** `profile.current(userId)`.
- **Aceite:** editar dados/avatar/senha; validação e erro API; persiste.

### F8 Carteiras
- **Rota:** `/wallets` protegida.
- **REST:** `GET/POST/PUT /api/wallets*`.
- **Cache:** `wallets.list(userId)`.
- **Aceite:** principal/secundária, cadastro/edição, validação, persiste.

## 8) Observações de implementação (para execução futura)

- Usar `execute` + `tools.opencode.session.move` apenas se criar worktree fora do diretório e for torná-la principal (não aplicável neste planejamento).
- Ao implementar, consultar skills conforme tarefa: `frontend-design`/`front-end-developer`, `accessibility`, `test-driven-development`/`verification-before-completion`, `systematic-debugging`.
- Não usar valores Tailwind hardcoded para height/width/radius/text; usar tokens de `globals.css`.
- Não adicionar `setTimeout` como sincronização em E2E; usar waits de UI/rede/evento.
- Seguir o workflow de desenvolvimento em [docs/workflow.md](./workflow.md): branch a partir de `develop`, atualização deste plano com evidência, autorização antes do commit e PR para `develop` com squash merge humano.

## 9) Checklist final de entrega

- [ ] Todas as telas implementadas (desktop/mobile, incluindo perfil/carteiras/confirmação mobile)
- [ ] Fluxo de compra completo com idempotência e recuperação
- [ ] Realtime conectado e testado com socket real
- [ ] 12 E2E obrigatórios + 4 visuais + report/traces
- [ ] Lighthouse (3x mediana) home/detalhe mobile/desktop com artifacts
- [ ] Vercel pública com SPA rewrite e mocks ativos
- [ ] `README.md` e `docs/architecture.md` atualizados
- [x] Footer desktop em todas as páginas Desktop, com tokens do design system (branch `feat/footer`, #6)
- [x] `docs/design-system/ntfs.pen` (design da aplicação) consultado e decisões registradas
