# Feature Specification: Assistente de Compras

**Feature Branch**: `001-assistente-compras`
**Created**: 2026-03-05
**Status**: Draft
**Input**: Aplicação para servir como assistente de compras; lista de itens com campos de análise de prioridades e lembretes, perfil financeiro do usuário, e sugestões de compra mensais.

---

## User Scenarios & Acceptance Manual *(mandatory)*

<!-- CONSTITUIÇÃO: Este projeto NÃO possui testes automatizados (Princípio V).
     Os cenários abaixo são verificados MANUALMENTE pelo implementador antes do merge.
     Priorize histórias independentes e verificáveis sem ferramentas de teste.
-->

### User Story 1 — Gerenciar itens da lista de compras (Priority: P1)

O usuário deseja adicionar, visualizar, editar, excluir e marcar como comprado cada item da sua lista, fornecendo todos os campos relevantes para análise de prioridade.

**Por que essa prioridade**: É o núcleo funcional da aplicação. Sem a lista de itens nada mais funciona.

**Verificação independente**: O usuário consegue abrir a aplicação, adicionar um item completo, visualizá-lo na lista, editá-lo, marcá-lo como comprado e excluí-lo — tudo isso de forma independente.

**Acceptance Scenarios**:

1. **Dado** que o usuário acessa a aplicação, **quando** clica em "Adicionar item" e preenche nome, valor, quantidade, tipo de preço, prioridade, necessário, pré-requisito, dificuldade e prazo, **então** o item aparece na lista principal com todos os dados salvos corretamente.
2. **Dado** que um item existe na lista, **quando** o usuário clica em "Editar", altera um ou mais campos e salva, **então** os novos dados são refletidos imediatamente na lista.
3. **Dado** que um item existe na lista, **quando** o usuário clica em "Marcar como comprado", **então** o campo `comprado` é atualizado para "Sim" e o item é visualmente diferenciado dos não comprados.
4. **Dado** que um item existe na lista, **quando** o usuário clica em "Excluir" e confirma, **então** o item é removido permanentemente da lista.
5. **Dado** que a lista tem muitos itens, **quando** o usuário aplica um filtro (ex.: mais baratos), **então** apenas itens que atendem ao critério aparecem, ordenados corretamente.

---

### User Story 2 — Perfil financeiro do usuário (Priority: P2)

O usuário deseja informar e atualizar seu valor disponível (saldo), situação financeira e data de fechamento de fatura para que a aplicação possa utilizar essas informações na análise de sugestões.

**Por que essa prioridade**: Os dados financeiros são prerequisito para a funcionalidade de sugestão (P3), mas a lista de compras funciona independentemente.

**Verificação independente**: O usuário acessa a seção de perfil financeiro, informa um valor disponível, a situação e o fechamento, e os dados são salvos. O histórico de alterações do valor disponível é visível ao usuário.

**Acceptance Scenarios**:

1. **Dado** que o usuário acessa o perfil financeiro, **quando** informa um novo valor disponível e salva, **então** o novo saldo é registrado e o valor anterior é adicionado ao histórico com data/hora da mudança.
2. **Dado** que o usuário acessa o perfil financeiro, **quando** seleciona a situação financeira (folgado / moderado / apertado) e salva, **então** a nova situação é refletida em toda a aplicação.
3. **Dado** que o usuário acessa o perfil financeiro, **quando** informa a data de fechamento de fatura (dia do mês), **então** o dado é salvo e usado pela funcionalidade de sugestão.
4. **Dado** que o valor disponível foi alterado múltiplas vezes, **quando** o usuário visualiza o histórico, **então** vê todos os registros com valor anterior, valor novo e data/hora de cada mudança.

---

### User Story 3 — Sugestão de compras mensais (Priority: P3)

Com base no saldo disponível, situação financeira e fechamento de fatura, a aplicação sugere quais itens da lista o usuário deveria comprar no mês atual.

**Por que essa prioridade**: Agrega inteligência à lista, mas depende dos dados financeiros (P2) e da lista (P1) estarem populados.

**Verificação independente**: O usuário, com perfil financeiro configurado e itens na lista, solicita sugestões e recebe uma lista recomendada de itens ordenada por relevância, respeitando o saldo e os critérios da situação.

**Acceptance Scenarios**:

1. **Dado** que o usuário tem saldo R$500, situação "moderado" e fechamento em 10 dias, **quando** solicita sugestões, **então** recebe uma lista de itens não comprados priorizando necessários, dentro do orçamento, ordenados por prioridade e prazo.
2. **Dado** que a situação financeira é "apertado", **quando** o usuário solicita sugestões, **então** apenas itens marcados como "necessário = sim" são considerados, priorizando os de menor valor e maior prioridade.
3. **Dado** que a situação financeira é "folgado", **quando** o usuário solicita sugestões, **então** itens não essenciais também podem aparecer, e o limite de valor é mais permissivo.
4. **Dado** que o fechamento de fatura está próximo (ex.: ≤ 7 dias), **quando** o usuário solicita sugestões, **então** itens com prazo prestes a vencer recebem destaque adicional nas sugestões.
5. **Dado** que o total dos itens sugeridos somados ultrapassa o saldo disponível, **então** a aplicação exibe aviso claro e sugere subset viável dentro do orçamento.

---

### User Story 4 - Atualizar o Valor disponível ao comprar um item (Priority: P3)

Quando o usuário compra um item, a aplicação deve questionar se o usuario deseja subtrair o valor do item do valor disponível. Se sim, deve subtrair o valor do item do valor disponível. Se não, deve apenas marcar o item como comprado.

**Por que essa prioridade**: Depende de ter itens na lista com valor (P1) e perfil financeiro com valor disponível preenchido (P2).

**Verificação independente**: O usuário compra um item e a aplicação pergunta se deseja subtrair o valor do item do valor disponível. Se sim, o valor disponível é atualizado.

**Acceptance Scenarios**:

1. **Dado** que o possui varios itens com valor presente e marca um deles como comprado, **quando** a aplicação pergunta se deseja subtrair o valor do item do valor disponível, **então** o valor disponível é atualizado.
2. **Dado** que o possui varios itens com valor presente e marca um deles como comprado, **quando** se o valor disponível for menor que o valor do item, **então** a aplicação não deve perguntar se deseja subtrair o valor do item do valor disponível.
3. **Dado** que o possui varios itens com valor presente e marca um deles como comprado, **quando** se o valor disponível for menor que o valor do item, **então** a aplicação deve exibir um aviso ao usuário "O valor disponível é menor que o valor do item. Ele não será subtraído do valor disponível." e não deve subtrair o valor do item do valor disponível.
4. **Dado** que o possui varios itens com valor presente e marca um deles como comprado, **quando** se o valor disponível não estiver preenchido, **então** a aplicação não deve perguntar se deseja subtrair o valor do item do valor disponível.

---

### Edge Cases

- O que acontece quando o usuário tenta adicionar um item sem preencher o nome (campo obrigatório)?
  - A aplicação não deve permitir salvar o item sem o nome.
- O que acontece quando o valor disponível é zero ou negativo?
  - Não deve ser possível solicitar sugestões.
- O que acontece quando todos os itens da lista já estão marcados como "comprado"?
  - A aplicação deve exibir um aviso ao usuário "Parabéns! Você já comprou todos os itens da lista."
  - Não deve ser possível solicitar sugestões.
- O que acontece quando não há itens na lista ao solicitar sugestão?
  - Não deve ser possível solicitar sugestões.
- O que acontece quando o `pré_requisito` de um item aponta para um item ainda não comprado — a sugestão deve alertar sobre isso?
  - `pre_requisito` deve ser apenas um texto ou vazio. Uma evolução futura é permitir que o usuário selecione um item da lista como pré-requisito.
- Como o prazo para compra é tratado quando já venceu?
  - A aplicação deve exibir visualmente que com cor vermelha o item que está com o prazo de compra vencido.

---

## Requirements *(mandatory)*

### Functional Requirements

**Gestão de Itens**

- **FR-001**: O sistema DEVE permitir ao usuário adicionar um item com os campos: nome (obrigatório), valor (monetário), quantidade, tipo_preço, prioridade, necessário, comprado, pré_requisito, dificuldade e prazo para compra.
- **FR-002**: O sistema DEVE permitir visualizar todos os itens da lista em uma tela principal.
- **FR-003**: O sistema DEVE permitir editar qualquer campo de um item existente.
- **FR-004**: O sistema DEVE permitir excluir um item com confirmação antes da exclusão.
- **FR-005**: O sistema DEVE permitir marcar/desmarcar um item como "comprado" diretamente da lista, sem abrir a tela de edição. *Nota: desmarcar um item comprado NÃO reverte a subtração de saldo realizada (US4) — o saldo deve ser ajustado manualmente pelo usuário se necessário.*
- **FR-006**: O campo `tipo_preço` DEVE aceitar os valores: "muito barato", "barato", "normal", "caro", "muito caro".
- **FR-007**: O campo `prioridade` DEVE ser numérico (0 = maior prioridade; quanto maior o valor, menor a prioridade).
- **FR-008**: O campo `necessário` DEVE ser um booleano (Sim / Não).
- **FR-009**: O campo `comprado` DEVE ser um booleano (Sim / Não), com valor padrão "Não".
- **FR-010**: O campo `dificuldade` DEVE ser um enum com valores: "muito fácil", "fácil", "médio", "difícil", "muito difícil".
- **FR-011**: O campo `prazo para compra` DEVE ser uma data (dia/mês/ano).
- **FR-012**: O campo `pré_requisito` DEVE ser texto livre ou vazio.

**Filtros e Ordenação**

- **FR-013**: A lista DEVE ser filtrável/ordenável por: dificuldade (mais fácil → mais difícil), valor (mais barato → mais caro), prazo (mais próximo do vencimento), prioridade (menor número → maior número) e necessários (necessários primeiro).
- **FR-014**: ~~O usuário DEVE poder combinar filtros.~~ *Simplificação v1: filtros são exclusivos (um de cada vez, via chips). Combinação de filtros é uma evolução futura.*
- **FR-015**: O estado do filtro selecionado DEVE ser visível na interface.

**Perfil Financeiro**

- **FR-016**: O sistema DEVE permitir ao usuário informar o valor disponível (saldo) em moeda real (R$).
- **FR-017**: Toda alteração no valor disponível DEVE ser registrada no histórico com: valor anterior, valor novo e data/hora da mudança.
- **FR-018**: O usuário DEVE poder visualizar o histórico completo de alterações do valor disponível.
- **FR-019**: O sistema DEVE permitir informar a situação financeira, com os valores: "folgado", "moderado", "apertado".
- **FR-020**: O sistema DEVE permitir informar o dia do mês do fechamento de fatura (1–31).

**Sugestão de Compras**

- **FR-021**: O sistema DEVE oferecer uma funcionalidade de sugestão de compras mensais acionada pelo usuário.
- **FR-022**: A sugestão DEVE considerar: saldo disponível, situação financeira, prazo de fechamento de fatura, prioridade dos itens, necessidade dos itens e valor dos itens.
- **FR-023**: Em situação "apertado", a sugestão DEVE incluir apenas itens com `necessário = Sim`.
- **FR-024**: Em situação "moderado", a sugestão DEVE priorizar necessários mas pode incluir não necessários de alta prioridade dentro do orçamento remanescente.
- **FR-025**: Em situação "folgado", todos os itens não comprados são candidatos à sugestão.
- **FR-026**: A sugestão DEVE respeitar o saldo disponível — o total dos itens sugeridos NÃO DEVE ultrapassar o valor disponível.
- **FR-027**: Itens com prazo próximo do fechamento de fatura DEVEM receber peso adicional no ranking de sugestão.
- **FR-028**: Itens já marcados como "comprado" NÃO DEVEM aparecer nas sugestões.
- **FR-029**: A sugestão DEVE exibir o total estimado dos itens recomendados e o saldo remanescente.

### Key Entities

- **Item**: Unidade central da lista. Atributos: id, nome, valor, quantidade, tipo_preço, prioridade, necessário, comprado, pré_requisito, dificuldade, prazo_compra, criado_em, atualizado_em.
- **PerfilFinanceiro**: Dados financeiros do usuário. Atributos: valor_disponivel, situacao_financeira, dia_fechamento_fatura.
- **HistoricoSaldo**: Registro imutável de cada alteração de saldo. Atributos: id, valor_anterior, valor_novo, alterado_em.

---

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: O usuário consegue adicionar, editar, excluir e marcar um item como comprado em menos de 30 segundos por operação.
- **SC-002**: A lista exibe todos os itens ordenados pelo filtro selecionado sem demora perceptível (< 1 segundo para listas de até 200 itens).
- **SC-003**: O histórico de saldo nunca perde registros — cada alteração de valor disponível DEVE sempre gerar uma entrada no histórico.
- **SC-004**: A sugestão de compras respeita 100% das vezes o saldo disponível — nunca sugere compras acima do valor informado pelo usuário.
- **SC-005**: A sugestão de compras em situação "apertado" exclui 100% dos itens marcados como não necessários.
- **SC-006**: O usuário entende rapidamente o estado atual da sua lista — itens comprados são visualmente distintos dos pendentes.
- **SC-007**: A aplicação funciona corretamente com listas de até 200 itens sem degradação visual ou de usabilidade.

---

## Assumptions

- A aplicação é de uso pessoal (um único usuário/dono da lista) — não há autenticação multi-usuário nesta versão.
- O valor disponível representa o orçamento mensal disponível para compras, não um saldo bancário geral.
- O `pré_requisito` é apenas informativo (texto livre) — a aplicação não valida dependências automáticas entre itens nesta versão.
- Moeda padrão: Real brasileiro (R$).
- A data de "prazo para compra" é opcional; itens sem prazo têm menor urgência nas sugestões.
- Dados são persistidos localmente (não há sincronização em nuvem nesta versão).
- A sugestão usa o saldo × quantidade — o valor total de um item é `valor × quantidade`.

---

## Known Issues

| # | Severidade | Descrição | Componente |
|---|---|---|---|
| 1 | 🟡 UI | **FiltroChips cresce verticalmente** — quando há poucos ou nenhum item na lista, os chips de filtro expandem na vertical em vez de permanecer em uma única linha horizontal com scroll | `FiltroChips.tsx` / `(tabs)/index.tsx` |
| 2 | 🟡 UX | **Prazo de compra não pode ser removido** — após definir um prazo, o usuário só consegue alterá-lo para outra data, mas não removê-lo (voltar ao estado "sem prazo") | `novo.tsx` / `[id].tsx` |
