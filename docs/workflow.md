# Workflow de desenvolvimento

Processo obrigatório para todas as tarefas do NFT Marketplace (Kurio). Este arquivo é a fonte única do processo; o resumo operacional para agentes fica em `AGENTS.md`.

## Escopo

Aplica-se a qualquer mudança no repositório: funcionalidade, correção, refatoração, testes, documentação ou tarefa de manutenção.

## Regras não negociáveis

1. Toda tarefa começa em uma branch criada a partir de `develop` atualizado (`git pull`).
2. Nunca commitar ou pushar diretamente em `develop` ou `main`.
3. Antes de commitar, pedir autorização explícita ao responsável. A autorização cobre commit + push da branch + abertura do PR; **não** cobre o merge.
4. Ao concluir a tarefa, atualizar `docs/development-plan.md` marcando como concluído apenas o que tem evidência (código, teste ou PR).
5. O PR sempre tem base `develop` e precisa de CI verde. O merge é feito por uma pessoa, via **squash**, após review.
6. Não usar `git push --force`, não reescrever commits já publicados e não mergear sem CI verde.

## 1. Criar a branch

```bash
git checkout develop
git pull origin develop
git checkout -b feat/<slug>
```

Prefixos:

| Prefixo     | Uso                                      |
| ----------- | ---------------------------------------- |
| `feat/`     | nova funcionalidade                      |
| `fix/`      | correção de bug                          |
| `chore/`    | manutenção, configuração, dependências   |
| `docs/`     | documentação                             |
| `test/`     | testes                                   |
| `refactor/` | refatoração sem mudança de comportamento |

Regras: slug curto em kebab-case e descritivo; uma tarefa por branch. Exemplos: `feat/profile-wallets`, `fix/cart-coupon-validation`, `docs/development-workflow`.

## 2. Desenvolver

- Consultar antes de implementar: `docs/challenge.md`, `docs/architecture.md`, `docs/development-plan.md` e o design em `docs/design-system/`.
- Respeitar as constraints de `AGENTS.md`: mocks apenas na camada de rede (MSW + Socket.IO binding), dinheiro como string decimal, quantidades inteiras, cotação da API é final, criação de pedido idempotente, isolamento por usuário/sessão e tokens de `src/app/globals.css`.
- Não incluir no commit: `.env`, artefatos de build, reports, worktrees ou arquivos locais.

## 3. Verificar antes de pedir commit

```bash
pnpm lint && pnpm typecheck && pnpm test:unit && pnpm build
```

Quando a tarefa alterar um fluxo coberto por E2E, rodar também a suíte completa ou o spec afetado:

```bash
VITE_E2E=on pnpm exec playwright test <spec> --project=chromium-desktop
```

Corrigir as falhas antes de pedir autorização. Não commitar com checks vermelhos.

## 4. Atualizar o plano

Em `docs/development-plan.md`:

- marcar `[x]` somente itens concluídos e comprovados;
- manter `[ ]` nos itens parciais, descrevendo o que falta;
- atualizar a tabela **Estado atual** quando o status da área mudar;
- registrar a branch/PR correspondente na tabela **Sequência de PRs** (ex.: `#12`);
- marcar o checklist final (seção 9) apenas quando o item estiver de fato entregue.

Atualizar `docs/architecture.md` sempre que houver decisão, desvio de design ou mudança de contrato/cache.

## 5. Pedir autorização para commit

Enviar uma mensagem curta com:

- resumo do que foi feito;
- arquivos alterados;
- comandos de verificação executados e resultado;
- itens do plano marcados;
- riscos, desvios ou pendências.

Só executar os passos 6 e 7 depois de uma autorização explícita. Ajustes solicitados devem ser feitos e verificados antes do commit.

## 6. Commitar e publicar

Commits atômicos em [Conventional Commits](https://www.conventionalcommits.org/):

```text
tipo(escopo): descrição no imperativo
```

Exemplos: `feat(cart): add coupon validation`, `fix(auth): preserve redirect after session expiry`, `docs(workflow): document branch and PR rules`.

```bash
git add <arquivos>
git commit -m "tipo(escopo): descrição"
git push -u origin feat/<slug>
```

Não usar `git add -A` às cegas; revisar `git status` e `git diff` antes de commitar.

## 7. Abrir o PR

```bash
gh pr create --base develop --head feat/<slug> \
  --title "tipo(escopo): descrição" \
  --body-file <arquivo-ou-heredoc>
```

Template de descrição:

```markdown
## Resumo

<!-- O que muda e por quê -->

## Plano atualizado

<!-- Itens de docs/development-plan.md marcados e evidência -->

## Como testar

<!-- Passos manuais e comandos -->

## Riscos e desvios

<!-- Limitações, decisões e follow-ups -->

## Checklist

- [ ] `pnpm lint`
- [ ] `pnpm typecheck`
- [ ] `pnpm test:unit`
- [ ] `pnpm build`
- [ ] `pnpm test:e2e` (quando aplicável)
```

- PR pequeno, mergeável e sem trabalho em andamento (WIP).
- Acompanhar o CI com `gh pr checks --watch` e corrigir falhas antes de pedir review.

## 8. Review e merge (humano)

1. Uma pessoa revisa o PR; o agente apenas faz os ajustes solicitados.
2. Com CI verde e aprovação, o merge em `develop` é feito via **squash merge**.
3. Deletar a branch após o merge.
4. Atualizar o clone local:

```bash
git checkout develop
git pull origin develop
git branch -d feat/<slug>
```

O agente não faz merge sem autorização humana explícita.

## Checklist rápido

Copiar no início e no fim da tarefa:

- [ ] branch criada a partir de `develop` atualizado
- [ ] implementação concluída
- [ ] `docs/development-plan.md` atualizado com evidência
- [ ] docs de arquitetura atualizadas (se aplicável)
- [ ] lint, typecheck, unit e build verdes
- [ ] E2E verde quando aplicável
- [ ] autorização de commit pedida e recebida
- [ ] commits em Conventional Commits
- [ ] push da branch e PR para `develop` abertos
- [ ] CI verde
- [ ] review e squash merge por uma pessoa
- [ ] branch local/remota removida

## Exceções

- **Hotfix urgente em produção:** criar `fix/<slug>` a partir de `main`, abrir PR para `main` e, após o merge, fazer back-merge de `main` em `develop`. Registrar a exceção no PR.
- **Documentação apenas:** mesmas regras de branch, autorização e PR; os checks de código podem ser reduzidos, mas o build não deve ser quebrado.
