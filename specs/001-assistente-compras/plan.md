# Implementation Plan: Assistente de Compras

**Branch**: `001-assistente-compras` | **Date**: 2026-03-05 | **Spec**: [spec.md](file:///home/baladapp-2454/Documentos/Projetos/assistenteDeCompras/specs/001-assistente-compras/spec.md)
**Input**: Feature specification from `/specs/001-assistente-compras/spec.md`

## Summary

Aplicação mobile para gerenciar uma lista de compras pessoal com priorização inteligente.
O app permite cadastrar itens com múltiplos atributos (valor, prioridade, dificuldade, prazo),
manter um perfil financeiro com histórico de saldo, e receber sugestões de compra mensais
baseadas na situação financeira e orçamento do usuário.

Stack: Expo SDK 54 + TypeScript + React Native Paper + expo-sqlite + expo-router.

## Technical Context

**Language/Version**: TypeScript 5.9 (Expo SDK 54)
**Primary Dependencies**: React Native 0.81, React 19, expo-router 6.x, react-native-paper 5.x, date-fns 4.x
**Storage**: SQLite via `expo-sqlite` 16.x (local, sem servidor)
**Testing**: Sem testes automatizados (Princípio V da Constituição)
**Target Platform**: Android/iOS via Expo Go (SDK 54)
**Project Type**: Mobile App (React Native / Expo)
**Performance Goals**: < 1s para listar até 200 itens (SC-002), < 30s por operação CRUD (SC-001)
**Constraints**: Offline-capable, single-user, persistência local only
**Scale/Scope**: Single user, até 200 itens, 6 telas, 3 entidades SQLite

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Princípio | Status | Verificação |
|---|-----------|--------|-------------|
| I | **SRP** | ✅ | Repositórios isolam persistência, Contexts isolam estado, Services isolam lógica. Nenhum arquivo > 200 linhas. |
| II | **Nomenclatura Expressiva** | ✅ | Nomes em português claro (`valorTotal`, `prazoVencido`, `podeSugerirSubtracao`). Enums tipados. |
| III | **Simplicidade (KISS + YAGNI)** | ✅ | Context API (sem Redux). SQLite direto (sem ORM). Funções puras para sugestão. |
| IV | **Camadas Claras** | ✅ | `app/` (UI) → `contexts/` (estado) → `services/` (lógica) → `repositories/` (dados) → `db/` (SQLite). |
| V | **Sem Testes Automatizados** | ✅ | Zero infraestrutura de teste. Acceptance scenarios verificados manualmente. |
| VI | **Código Revisável** | ✅ | Arquivos limpos, sem dead code, castings explícitos documentados. |

## Project Structure

### Documentation (this feature)

```text
specs/001-assistente-compras/
├── spec.md              # Especificação da feature
├── plan.md              # Este arquivo
├── research.md          # Phase 0: decisões tecnológicas
├── data-model.md        # Phase 1: entidades, DDL, state transitions
├── quickstart.md        # Phase 1: guia de início rápido
├── contracts/
│   └── ui-contracts.md  # Phase 1: contratos de interface
└── tasks.md             # Phase 2: tarefas de implementação
```

### Source Code (repository root)

```text
assistente-compras/            # App Expo
├── app/                       # Telas (file-based routing via expo-router)
│   ├── _layout.tsx            # Root layout: DB init + Providers + Stack
│   ├── (tabs)/
│   │   ├── _layout.tsx        # Tab navigator (Lista, Sugestões, Perfil)
│   │   ├── index.tsx          # US1: Lista de itens + filtros
│   │   ├── sugestoes.tsx      # US3: Sugestões de compra
│   │   └── perfil.tsx         # US2: Perfil financeiro
│   ├── item/
│   │   ├── novo.tsx           # US1: Formulário novo item
│   │   └── [id].tsx           # US1: Formulário editar item
│   └── historico.tsx          # US2: Histórico de saldo
├── src/
│   ├── components/            # Componentes reutilizáveis
│   │   ├── ItemCard.tsx       # US1/US4: Card de item com toggle comprado
│   │   ├── FiltroChips.tsx    # US1: Chips de filtro horizontal
│   │   └── HistoricoItem.tsx  # US2: Linha do histórico de saldo
│   ├── contexts/
│   │   ├── ItemsContext.tsx   # Estado global da lista de itens
│   │   └── FinanceiroContext.tsx # Estado global do perfil financeiro
│   ├── db/
│   │   └── database.ts        # DDL SQLite + initDatabase()
│   ├── repositories/
│   │   ├── itemRepository.ts  # CRUD de itens via SQLite
│   │   └── perfilRepository.ts # CRUD de perfil + histórico via SQLite
│   ├── services/
│   │   └── sugestaoService.ts # US3: Algoritmo de sugestão
│   └── types/
│       └── index.ts           # Tipos globais, enums e utilitários
├── app.json                   # Configuração Expo
├── package.json               # Dependências
├── tsconfig.json              # Configuração TypeScript
└── .gitignore                 # Gitignore interno do Expo
```

**Structure Decision**: Projeto único (mobile app), sem separação frontend/backend.
Camadas dentro de `src/` seguem o Princípio IV: `components` (UI) → `contexts` (estado) → `services` (lógica) → `repositories` (dados) → `db` (SQLite).

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|--------------------------------------|
| Casting explícito `!!` em props | Necessário para compatibilidade com a bridge nativa do Android no Expo SDK 54 | Sem casting, o Android lança `java.lang.String cannot be cast to java.lang.Boolean` |
