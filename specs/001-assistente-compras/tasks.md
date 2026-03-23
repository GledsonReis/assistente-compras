# Tasks: Assistente de Compras

**Input**: Design documents from `/specs/001-assistente-compras/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/ ✅

**Tests**: Este projeto NÃO possui testes automatizados (Princípio V da constituição). NÃO inclua tarefas de teste automatizado. Acceptance scenarios são verificados manualmente pelo implementador antes do merge.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Inicialização do projeto Expo e configuração da estrutura base.

- [x] T001 Criar projeto Expo com `create-expo-app` (blank-typescript) em `assistente-compras/`
- [x] T002 Instalar dependências: `expo-sqlite`, `expo-router`, `react-native-paper`, `react-native-safe-area-context`, `date-fns`, `@expo/vector-icons`, `expo-linking`, `expo-constants`
- [x] T003 [P] Configurar `app.json` com scheme, plugins e metadados do app
- [x] T004 [P] Configurar `tsconfig.json` com paths e strict mode

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Infraestrutura core que DEVE ser concluída antes de qualquer User Story.

**⚠️ CRITICAL**: Nenhuma User Story pode começar sem esta fase completa.

- [x] T005 Criar tipos globais e enums em `src/types/index.ts` (Item, PerfilFinanceiro, HistoricoSaldo, TipoPreco, Dificuldade, SituacaoFinanceira, FiltroOrdem)
- [x] T006 [P] Criar utilitários em `src/types/index.ts` (`valorTotal`, `formatarMoeda`, `prazoVencido`, `prazoProximo`)
- [x] T007 Criar DDL SQLite e `initDatabase()` em `src/db/database.ts` (tabelas: itens, perfil_financeiro, historico_saldo)
- [x] T008 Criar `RootLayout` em `app/_layout.tsx` (PaperProvider + SafeAreaProvider + inicialização do banco + Stack)
- [x] T009 [P] Criar layout de tabs em `app/(tabs)/_layout.tsx` (3 abas: Lista, Sugestões, Perfil)

**Checkpoint**: ✅ Infraestrutura pronta.

---

## Phase 3: User Story 1 — Gerenciar Itens da Lista (Priority: P1) 🎯 MVP

**Goal**: O usuário consegue adicionar, visualizar, editar, excluir e marcar itens como comprados, com filtros e ordenação.

**Independent Test**: Abrir app → adicionar item completo → visualizar na lista → editar → marcar como comprado → excluir com confirmação → aplicar filtro.

### Acceptance Manual para User Story 1 ⚠️

> **Verifique manualmente antes de fazer merge (sem testes automatizados — Princípio V)**
> 1. Adicionar item com todos os campos → aparece na lista com dados corretos
> 2. Editar o item → mudanças refletidas imediatamente
> 3. Marcar como comprado → diferenciação visual (fundo + ícone)
> 4. Excluir com confirmação → item removido permanentemente
> 5. Aplicar filtro (ex.: mais baratos) → lista reordenada corretamente

### Implementation for User Story 1

- [x] T010 [US1] Implementar `ItemRepository` com CRUD completo em `src/repositories/itemRepository.ts` (getAll, getById, create, update, delete, toggleComprado)
- [x] T011 [US1] Criar `ItemsContext` em `src/contexts/ItemsContext.tsx` (estado global da lista com filtro e ordenação)
- [x] T012 [P] [US1] Criar componente `FiltroChips` em `src/components/FiltroChips.tsx` (chips horizontais por tipo de filtro)
- [x] T013 [P] [US1] Criar componente `ItemCard` em `src/components/ItemCard.tsx` (card com nome, valor, chips, toggle comprado, botão excluir, diálogo de confirmação)
- [x] T014 [US1] Implementar tela Lista de Itens em `app/(tabs)/index.tsx` (FlatList + FAB + FiltroChips + empty state + "todos comprados")
- [x] T015 [US1] Implementar formulário Novo Item em `app/item/novo.tsx` (TextInput, SegmentedButtons, Switch, DatePicker + validação de nome obrigatório)
- [x] T016 [US1] Implementar formulário Editar Item em `app/item/[id].tsx` (carrega item por ID, pré-popula campos, UPDATE no salvar)

**Checkpoint**: ✅ User Story 1 totalmente funcional.

---

## Phase 4: User Story 2 — Perfil Financeiro (Priority: P2)

**Goal**: O usuário informa e atualiza saldo disponível, situação financeira e dia de fechamento, com histórico de todas as alterações de saldo.

**Independent Test**: Acessar perfil → informar saldo → alterar situação → salvar dia de fechamento → visualizar histórico com registros corretos.

### Acceptance Manual para User Story 2 ⚠️

> **Verifique manualmente antes de fazer merge (sem testes automatizados — Princípio V)**
> 1. Informar novo valor disponível e salvar → saldo registrado + histórico com valor anterior e novo
> 2. Selecionar situação financeira → refletida em toda a aplicação
> 3. Informar dia do fechamento de fatura → dado salvo e persistido
> 4. Visualizar histórico → todos os registros com valor anterior, valor novo e data/hora

### Implementation for User Story 2

- [x] T017 [US2] Implementar `PerfilRepository` e `HistoricoRepository` em `src/repositories/perfilRepository.ts` (getPerfil, atualizarSaldo com transação atômica, atualizarSituacao, atualizarDiaFechamento, getHistorico)
- [x] T018 [US2] Criar `FinanceiroContext` em `src/contexts/FinanceiroContext.tsx` (estado global do perfil + funções de atualização)
- [x] T019 [P] [US2] Criar componente `HistoricoItem` em `src/components/HistoricoItem.tsx` (linha com valor_anterior → valor_novo + data formatada)
- [x] T020 [US2] Implementar tela Perfil em `app/(tabs)/perfil.tsx` (cards: saldo, situação financeira com SegmentedButtons, fechamento de fatura + Snackbar)
- [x] T021 [US2] Implementar tela Histórico de Saldo em `app/historico.tsx` (FlatList de HistoricoItem + empty state)

**Checkpoint**: ✅ User Stories 1 e 2 funcionais.

---

## Phase 5: User Story 3 — Sugestão de Compras Mensais (Priority: P3)

**Goal**: O app sugere quais itens comprar com base no saldo, situação financeira e prioridade.

**Independent Test**: Com perfil preenchido e itens na lista → gerar sugestões → verificar que respeita saldo e regras de situação.

### Acceptance Manual para User Story 3 ⚠️

> **Verifique manualmente antes de fazer merge (sem testes automatizados — Princípio V)**
> 1. Saldo R$500, situação "moderado", fechamento em 10 dias → sugestão prioriza necessários, dentro do orçamento
> 2. Situação "apertado" → apenas itens com necessário = Sim
> 3. Situação "folgado" → itens não essenciais também aparecem
> 4. Fechamento ≤ 7 dias → itens com prazo urgente em destaque
> 5. Total sugerido ≤ saldo → aviso se ultrapassar (safety)

### Implementation for User Story 3

- [x] T022 [US3] Implementar `sugestaoService` em `src/services/sugestaoService.ts` (algoritmo: filtrar por situação → ordenar por prioridade/prazo/valor → selecionar dentro do orçamento)
- [x] T023 [US3] Implementar tela Sugestões em `app/(tabs)/sugestoes.tsx` (botão gerar + lista de sugeridos + total + saldo remanescente + estados desabilitados)

**Checkpoint**: ✅ User Stories 1, 2 e 3 funcionais.

---

## Phase 6: User Story 4 — Subtração de Saldo ao Comprar (Priority: P3)

**Goal**: Ao marcar um item como comprado, oferecer a dedução do valor do saldo disponível.

**Independent Test**: Marcar item como comprado → diálogo aparece (quando elegível) → confirmar subtrai saldo → verificar histórico.

### Acceptance Manual para User Story 4 ⚠️

> **Verifique manualmente antes de fazer merge (sem testes automatizados — Princípio V)**
> 1. Item com valor = R$50, saldo = R$200 → marcar como comprado → diálogo aparece
> 2. Confirmar "Sim" → saldo atualizado para R$150 + histórico registrado
> 3. Recusar "Não" → saldo inalterado, item marcado como comprado
> 4. Item com valor = R$300, saldo = R$200 → aviso inline exibido, sem diálogo
> 5. Item sem valor preenchido → sem diálogo, marca comprado silenciosamente

### Implementation for User Story 4

- [x] T024 [US4] Adicionar lógica `podeSugerirSubtracao` no `ItemCard` em `src/components/ItemCard.tsx` (verificar valor > 0, saldo > 0, valorTotal ≤ saldo)
- [x] T025 [US4] Implementar diálogo de confirmação de subtração no `ItemCard` em `src/components/ItemCard.tsx` (Dialog com título, mensagem, botões Sim/Não)
- [x] T026 [US4] Integrar subtração de saldo com transação atômica em `src/contexts/ItemsContext.tsx` (toggle comprado + subtrai saldo + registra histórico)

**Checkpoint**: ✅ Todas as User Stories funcionais.

---

## Phase 7: Known Issues (Bug Fixes)

**Purpose**: Corrigir issues identificados na primera iteração.

- [x] T027 [P] Corrigir FiltroChips crescendo verticalmente quando poucos/nenhum item em `src/components/FiltroChips.tsx` e `app/(tabs)/index.tsx` (forçar altura fixa e overflow hidden no ScrollView horizontal)
- [x] T028 [P] Permitir remoção do prazo de compra (voltar ao "sem prazo") em `app/item/novo.tsx` e `app/item/[id].tsx` (adicionar botão "Remover prazo" quando prazo definido)

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Melhorias que afetam múltiplas User Stories.

- [x] T029 [P] Formatação monetária consistente em todos os componentes
- [x] T030 [P] Mensagens de erro inline nos formulários (validação visual)
- [x] T031 Loading states nos contextos (ItemsContext e FinanceiroContext)
- [x] T032 [P] Revisão de nomenclatura (conformidade com Princípio II)
- [x] T033 [P] Limpeza de dead code (conformidade com Princípio VI)
- [x] T034 Rodar validação manual do `quickstart.md`


---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — pode começar imediatamente
- **Foundational (Phase 2)**: Depende de Phase 1 — BLOQUEIA todas as User Stories
- **US1 (Phase 3)**: Depende de Phase 2 — MVP standalone
- **US2 (Phase 4)**: Depende de Phase 2 — independente de US1
- **US3 (Phase 5)**: Depende de Phase 2 + dados de US1 (itens) e US2 (perfil) — pode ser implementada em paralelo mas testada só com US1+US2 prontas
- **US4 (Phase 6)**: Depende de US1 (ItemCard) e US2 (FinanceiroContext) — integração cross-story
- **Known Issues (Phase 7)**: Depende de US1 (componentes existentes)
- **Polish (Phase 8)**: Depende de todas as US desejadas estarem prontas

### User Story Dependencies

```
Phase 1 (Setup)
    └── Phase 2 (Foundational)
            ├── Phase 3: US1 (P1) 🎯 MVP
            │       └── Phase 7: Known Issues
            ├── Phase 4: US2 (P2)
            ├── Phase 5: US3 (P3) ← depende de dados de US1 + US2
            └── Phase 6: US4 (P3) ← depende de US1 + US2
                    └── Phase 8: Polish
```

### Parallel Opportunities

- T003 e T004 (Setup)
- T006 e T009 (Foundational)
- T012 e T013 (US1: componentes)
- T019 (US2: componente independente)
- T027 e T028 (Known Issues: arquivos diferentes)
- T029, T030, T032, T033 (Polish: arquivos diferentes)

---

## Parallel Example: User Story 1

```bash
# Modelos e repositórios primeiro:
Task: T010 "Implementar ItemRepository em src/repositories/itemRepository.ts"

# Depois, componentes em paralelo:
Task: T012 "Criar FiltroChips em src/components/FiltroChips.tsx"
Task: T013 "Criar ItemCard em src/components/ItemCard.tsx"

# Por fim, telas (dependem dos componentes):
Task: T014 "Implementar ListaScreen em app/(tabs)/index.tsx"
Task: T015 "Implementar NovoItemScreen em app/item/novo.tsx"
Task: T016 "Implementar EditarItemScreen em app/item/[id].tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — bloqueia tudo)
3. Complete Phase 3: User Story 1
4. **STOP and VALIDATE**: Testar US1 manualmente
5. Deploy/demo se pronto

### Incremental Delivery

1. Setup + Foundational → Infraestrutura pronta
2. + User Story 1 → Testar → **MVP!** 🎯
3. + User Story 2 → Testar → Perfil financeiro funcional
4. + User Story 3 → Testar → Sugestões inteligentes ativas
5. + User Story 4 → Testar → Subtração automática de saldo
6. + Known Issues → Corrigir bugs reportados
7. + Polish → Qualidade final

---

## Notes

- [P] tasks = arquivos diferentes, sem dependências
- [Story] label mapeia tarefa à User Story para rastreabilidade
- Cada User Story deve ser independentemente completável e testável
- Commit após cada tarefa ou grupo lógico
- Pare em qualquer checkpoint para validar a story independentemente
- Evite: tarefas vagas, conflitos no mesmo arquivo, dependências cross-story que quebram independência
