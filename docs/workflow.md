# Workflow de Desenvolvimento — NFT Marketplace

Este documento formaliza as regras de trabalho para cada tarefa desenvolvida no repositório do NFT Marketplace. Aplica-se a funcionalidades, correções, documentação e quaisquer alterações de código.

---

## 1. Antes de começar qualquer tarefa

Sempre que uma nova tarefa for iniciada, **deve ser criada uma nova branch** antes de escrever qualquer código. Nunca desenvolva diretamente na branch `develop`.

---

## 2. Base da branch

Toda nova branch deve ser criada a partir da branch **`develop`**.

Antes de criar a branch, **sempre atualize** a `develop` local:

```bash
git checkout develop
git pull origin develop
```

---

## 3. Nome da branch

O nome da branch deve ser **claro e específico**, refletindo a tarefa a ser desenvolvida. Deve incluir:

- O **número da tarefa** (issue/card)
- Uma **descrição curta e objetiva** do que será feito

**Formato padrão:**

```
feat/<numero-tarefa>-<descricao-da-tarefa>
```

**Exemplos:**

- `feat/42-adiciona-filtro-de-rede-no-catalogo`
- `feat/15-corrigi-quantidade-invalida-no-carrinho`
- `feat/88-atualiza-tokens-de-tamanho-do-cartao`

---

## 4. Desenvolvimento

Todo o trabalho da tarefa deve ser desenvolvido **dentro da própria branch criada**. Não altere código fora dela e não mescle trabalhos de outras tarefas na mesma branch.

---

## 5. Ao concluir o desenvolvimento

Quando o desenvolvimento estiver terminado, antes de commitar e abrir o pull request, faça a seguinte pergunta:

> **Pode ser criado um commit e aberto um pull request para a branch develop?**

Somente após confirmação positiva, siga os passos:

1. Crie o commit na sua branch.
2. Abra um pull request com destino à branch `develop`.
3. Descreva claramente o que foi feito e qual tarefa está sendo entregue.

---

## 6. Mensagens de commit

As mensagens de commit devem seguir o padrão **Conventional Commits**:

```
<tipo>(<escopo opcional>): <descricao>
```

**Tipos válidos:**

| Tipo     | Uso                                          |
|----------|----------------------------------------------|
| `feat`   | Nova funcionalidade                          |
| `fix`    | Correção de bug                              |
| `docs`   | Alterações apenas na documentação            |
| `chore`  | Tarefas de manutenção, dependências, build   |
| `refactor` | Refatoração de código sem mudar comportamento |
| `test`   | Adição ou ajuste de testes                   |

**Exemplos:**

- `feat(catalogo): adiciona filtro de rede Ethereum/Polygon/Solana`
- `fix(carrinho): corrige quantidade invalida ao editar item`
- `docs(workflow): registra regras de branch e pull request`

---

## 7. Aprovação do pull request

O pull request **só pode ser aprovado por um humano**. Não é permitido merge automático, nem aprovação por bots ou pipelines. Qualquer pessoa da equipe pode revisar e aprovar o PR.

---

## 8. Correções urgentes (hotfixes)

Esta regra também se aplica a correções urgentes. Mesmo em hotfixes, crie uma branch a partir de `develop`, desenvolva nela, e submeta um pull request para revisão humana antes de mesclar.

---

## 9. Resumo do fluxo

1. Atualize `develop` local (`git checkout develop` + `git pull`).
2. Crie uma branch a partir de `develop` com nome `feat/<numero-tarefa>-<descricao>`.
3. Desenvolva toda a tarefa dentro dessa branch.
4. Ao terminar, confirme: pode criar commit e abrir PR para `develop`?
5. Faça commit seguindo Conventional Commits.
6. Abra pull request para `develop`, já pronto para revisão humana.
7. Aguarde aprovação de um humano antes de mesclar.
