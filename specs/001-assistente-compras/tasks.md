# Tasks: Assistente de Compras

**Input**: Design documents from `/specs/001-assistente-compras/`
**Prerequisites**: plan.md ✅, spec.md ✅, data-model.md ✅, contracts/ui-contracts.md ✅, research.md ✅, quickstart.md ✅

**Testes**: Este projeto NÃO possui testes automatizados (Princípio V da constituição). Acceptance scenarios verificados manualmente via `quickstart.md`.

**Organização**: Tarefas agrupadas por história de usuário para implementação e verificação independente.

---

## Phase 1: Setup (Inicialização do Projeto)

**Purpose**: Criar a base do projeto Expo com TypeScript e instalar dependências.

- [x] T001 Inicializar projeto com `npx create-expo-app@latest assistente-compras --template blank-typescript` na raiz do repositório
- [x] T002 Instalar dependências: `npx expo install expo-sqlite expo-router react-native-paper react-native-safe-area-context` em `assistente-compras/`
- [x] T003 Instalar `date-fns` e devDependencies TypeScript em `assistente-compras/`
- [x] T004 [P] Criar estrutura de pastas: `src/db/`, `src/repositories/`, `src/services/`, `src/contexts/`, `src/components/`, `src/types/` em `assistente-compras/`
- [x] T005 [P] Configurar `tsconfig.json` com paths e strict mode em `assistente-compras/tsconfig.json`
- [x] T006 [P] Configurar `app.json` com nome, slug e scheme para expo-router em `assistente-compras/app.json`

---

## Phase 2: Fundação (Bloqueante para todas as histórias)

**Purpose**: Infraestrutura compartilhada que TODAS as histórias dependem.

> ⚠️ **CRÍTICO**: Nenhuma história de usuário pode iniciar antes desta fase.

- [x] T007 Criar tipos TypeScript globais (`Item`, `TipoPreco`, `Dificuldade`, `PerfilFinanceiro`, `SituacaoFinanceira`, `HistoricoSaldo`) em `src/types/index.ts`
- [x] T008 Implementar inicialização do banco SQLite com DDL completo (`itens`, `perfil_financeiro`, `historico_saldo`) e seed do perfil singleton em `src/db/database.ts`
- [x] T009 Implementar `_layout.tsx` raiz: inicializar banco ao montar + envolver app em `PaperProvider` e `SafeAreaProvider` em `app/_layout.tsx`
- [x] T010 [P] Criar `ItemsContext` (estado global da lista + ações CRUD) em `src/contexts/ItemsContext.tsx`
- [x] T011 [P] Criar `FinanceiroContext` (estado do perfil financeiro + ações de atualização) em `src/contexts/FinanceiroContext.tsx`
- [x] T012 Prover ambos os contextos no `_layout.tsx` raiz em `app/_layout.tsx`

**Checkpoint**: Banco inicializado, contextos prontos, app abre no Expo Go sem erros.

---

## Phase 3: US1 — Gerenciar Itens da Lista (P1) 🎯 MVP

**Goal**: CRUD completo de itens: adicionar, visualizar, editar, excluir, marcar como comprado, filtrar.

**Verificação independente**: Adicionar um item, vê-lo na lista, editá-lo, marcá-lo como comprado (sem diálogo de saldo — US4), excluí-lo com confirmação, aplicar filtro.

### Acceptance Manual US1
> Verificar manualmente os 5 cenários de `quickstart.md#US1` antes de fechar esta fase.

### Repositório e Serviço

- [x] T013 [P] [US1] Implementar `ItemRepository` com métodos: `getAll(filtro)`, `getById`, `insert`, `update`, `deleteById`, `toggleComprado` em `src/repositories/itemRepository.ts`
- [x] T014 [P] [US1] Implementar função `valorTotal(item)` e helper de formatação `formatarMoeda` em `src/types/index.ts`

### Tela Principal — Lista de Itens

- [x] T015 [US1] Implementar `(tabs)/_layout.tsx` com 3 abas: Lista, Sugestões, Perfil (ícones via react-native-paper) em `app/(tabs)/_layout.tsx`
- [x] T016 [US1] Implementar tela `(tabs)/index.tsx`: carregar itens do `ItemsContext`, exibir `FiltroChips`, lista de `ItemCard`, FAB "+" e empty state em `app/(tabs)/index.tsx`
- [x] T017 [US1] Implementar componente `ItemCard`: exibir nome, valor total, dificuldade, prazo (vermelho se vencido, âmbar se ≤ 7 dias), badge "comprado", toggle comprado e botão excluir (swipe ou ícone) em `src/components/ItemCard.tsx`
- [x] T018 [US1] Implementar componente `FiltroChips`: chips selecionáveis para `padrao | dificuldade | valor | prazo | prioridade | necessarios` em `src/components/FiltroChips.tsx`
- [x] T019 [US1] Implementar lógica de ordenação por filtro dentro do `ItemsContext` ou em helper `src/services/filtroService.ts`
- [x] T020 [US1] Implementar diálogo de confirmação de exclusão no `ItemCard` (Dialog do react-native-paper) em `src/components/ItemCard.tsx`

### Formulários Adicionar / Editar

- [x] T021 [US1] Implementar formulário `item/novo.tsx`: campos conforme `ui-contracts.md`, validação inline de `nome` obrigatório, DatePicker para prazo, `SegmentedButtons` para tipo_preço e dificuldade em `app/item/novo.tsx`
- [x] T022 [US1] Implementar formulário `item/[id].tsx`: carregar item pelo id, pré-popular campos, salvar via UPDATE, redirecionar para lista se id não encontrado em `app/item/[id].tsx`

**Checkpoint**: US1 completamente funcional. O app tem uma lista operacional com CRUD e filtros.

---

## Phase 4: US2 — Perfil Financeiro (P2)

**Goal**: Informar e salvar saldo disponível (com histórico), situação financeira e dia de fechamento de fatura.

**Verificação independente**: Alterar saldo, ver histórico com o novo registro; alterar situação e fechar o app — dado persiste.

### Acceptance Manual US2
> Verificar manualmente os 4 cenários de `quickstart.md#US2` antes de fechar esta fase.

### Repositório

- [x] T023 [US2] Implementar `PerfilRepository` com métodos: `get` (singleton), `updateSaldo` (transação atômica: UPDATE + INSERT historico), `updateSituacao`, `updateDiaFechamento` em `src/repositories/perfilRepository.ts`
- [x] T024 [US2] Implementar `HistoricoRepository` com método `getAll` (ordenado por `alterado_em DESC`) em `src/repositories/perfilRepository.ts`

### Telas

- [x] T025 [US2] Implementar tela `(tabs)/perfil.tsx`: campos de saldo, situação (SegmentedButtons), dia fechamento, botão salvar com Snackbar de confirmação, link para histórico em `app/(tabs)/perfil.tsx`
- [x] T026 [US2] Implementar componente `HistoricoItem`: exibir valor_anterior → valor_novo com data/hora formatada em `src/components/HistoricoItem.tsx`
- [x] T027 [US2] Implementar tela `historico.tsx`: listar `HistoricoSaldo[]` via `HistoricoRepository.getAll`, tela somente leitura em `app/historico.tsx`

**Checkpoint**: Perfil financeiro salvo, histórico de saldo registrado e visível.

---

## Phase 5: US3 — Sugestão de Compras Mensais (P3)

**Goal**: Gerar lista de compras sugeridas com base no saldo, situação e prazo de fechamento.

**Verificação independente**: Com itens na lista e perfil configurado, clicar em "Gerar Sugestões" retorna itens dentro do orçamento ordenados por relevância; saldo R$0 desabilita o botão.

### Acceptance Manual US3
> Verificar manualmente os 3 cenários de `quickstart.md#US3` antes de fechar esta fase.

### Serviço de Sugestão

- [x] T028 [US3] Implementar `sugestaoService.ts`: funções `podeSugerirSugestoes(itens, perfil)`, `isPrazoUrgente(prazo, diasParaFechamento)`, `calcularDiasParaFechamento(diaFechamento)` e `gerarSugestoes(itens, perfil)` conforme algoritmo em `data-model.md` em `src/services/sugestaoService.ts`

### Tela

- [x] T029 [US3] Implementar tela `(tabs)/sugestoes.tsx`: botão "Gerar Sugestões" (desabilitado conforme pré-condições), exibir lista de itens sugeridos com valor total por item, total estimado, saldo remanescente em `app/(tabs)/sugestoes.tsx`

**Checkpoint**: Sugestão de compras funcional com todas as regras de situação financeira.

---

## Phase 6: US4 — Subtrair Saldo ao Comprar (P3)

**Goal**: Ao marcar item como comprado, oferecer subtração do valor do item do saldo disponível (quando aplicável).

**Verificação independente**: Item com valor e saldo suficiente → diálogo aparece. Confirmar deduz saldo + registra histórico. Item sem valor ou saldo insuficiente → comportamento correto sem diálogo.

### Acceptance Manual US4
> Verificar manualmente os 5 cenários de `quickstart.md#US4` antes de fechar esta fase.

### Lógica

- [x] T030 [US4] Implementar função `podeSugerirSubtracao(item, perfil)` em `src/services/sugestaoService.ts`
- [x] T031 [US4] Atualizar `toggleComprado` no `ItemsContext` para: verificar `podeSugerirSubtracao`, se saldo insuficiente mostrar aviso inline (Snackbar), se elegível disparar callback para o componente exibir diálogo em `src/contexts/ItemsContext.tsx`
- [x] T032 [US4] Implementar diálogo de confirmação de subtração no `ItemCard`: título, mensagem com valores, botões "Sim"/"Não", chamada `PerfilRepository.updateSaldo` ao confirmar em `src/components/ItemCard.tsx`

**Checkpoint**: US4 completamente funcional. Marcar item como comprado deduz saldo quando confirmado.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Refinamentos que melhoram a experiência em todas as histórias.

- [ ] T033 [P] Revisar e padronizar formatação de valores monetários (`Intl.NumberFormat pt-BR`) em todos os componentes que exibem R$
- [ ] T034 [P] Garantir que todos os formulários exibem mensagens de erro inline conforme `ui-contracts.md` (contratos de formulário)
- [ ] T035 [P] Adicionar estados de loading nos contextos para feedback visual durante operações SQLite
- [ ] T036 Validar acceptance scenarios de todas as US manualmente conforme `quickstart.md`
- [ ] T037 [P] Revisar nomenclatura de funções, variáveis e tipos contra Princípio II da Constituição (nomenclatura expressiva)
- [ ] T038 [P] Remover dead code, `console.log` de debug e comentários desatualizados (Princípio VI)

---

## Dependencies & Execution Order

### Dependências entre Fases

- **Setup (Phase 1)**: Sem dependências — iniciar imediatamente
- **Foundational (Phase 2)**: Depende da Phase 1 — **bloqueia todas as histórias**
- **US1 (Phase 3)**: Depende da Phase 2 — MVP independente
- **US2 (Phase 4)**: Depende da Phase 2 — independente de US1 (mas US4 depende de ambos)
- **US3 (Phase 5)**: Depende de Phase 2 + idealmente US1 (itens) e US2 (perfil)
- **US4 (Phase 6)**: Depende de US1 (toggle comprado) + US2 (saldo disponível)
- **Polish (Phase 7)**: Depende de todas as histórias desejadas estarem completas

### Dependências dentro de cada História

```
US1: T013, T014 [P] → T015 → T016 → T017 → T018 → T019 → T020 → T021 → T022
US2: T023 → T024 → T025 → T026 → T027
US3: T028 → T029
US4: T030 → T031 → T032  (depende de T013 e T023 já existirem)
```

### Oportunidades de Paralelismo

- Dentro da Phase 1: T004, T005, T006 são paralelos
- Dentro da Phase 2: T010, T011 são paralelos (contextos independentes)
- Dentro da US1: T013, T014 são paralelos; T021, T022 podem ser paralelos após T013
- US2, US3 podem ser desenvolvidas em paralelo por desenvolvedores diferentes após Phase 2
- Dentro da Phase 7: T033, T034, T035, T037, T038 são paralelos

---

## Parallel Execution Examples

```bash
# Phase 1 — paralelo após T001-T003:
Task T004: Criar src/db/, src/repositories/, src/services/, ...
Task T005: Configurar tsconfig.json
Task T006: Configurar app.json

# Phase 2 — paralelo após T007-T009:
Task T010: Criar ItemsContext.tsx
Task T011: Criar FinanceiroContext.tsx

# US1 — paralelo:
Task T013: Implementar ItemRepository
Task T014: Implementar valorTotal e formatarMoeda
```

---

## Implementation Strategy

### MVP (US1 apenas)

1. Completar Phase 1: Setup
2. Completar Phase 2: Fundação
3. Completar Phase 3: US1
4. **PARAR e VALIDAR**: acceptance manual dos 5 cenários de US1
5. App funcional como lista de compras offline

### Entrega Incremental

1. Setup + Fundação → base pronta
2. US1 → lista funcional (MVP!) ✅
3. US2 → perfil financeiro ✅
4. US3 → sugestões de compras ✅
5. US4 → subtração automática de saldo ✅
6. Polish → qualidade final ✅

---

## Notes

- `[P]` = arquivo diferente, sem dependências, paralelizável
- `[USN]` = mapeia a tarefa à história de usuário correspondente
- Cada história DEVE ser verificada manualmente antes de avançar para a próxima
- Commit após cada tarefa ou grupo lógico
- Parar a cada checkpoint para validar a história individualmente
- Evitar: tarefas vagas, conflito de arquivo entre histórias, dependências cruzadas que quebrem independência
