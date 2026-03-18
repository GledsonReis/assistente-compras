# Implementation Plan: Assistente de Compras

**Branch**: `001-assistente-compras` | **Date**: 2026-03-05 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-assistente-compras/spec.md`

## Summary

Aplicação mobile de uso pessoal para gerenciar uma lista de compras com campos ricos de análise (prioridade, dificuldade, prazo, necessidade, tipo de preço). O app inclui um perfil financeiro do usuário com histórico de saldo e um mecanismo de sugestão de compras mensais baseado na situação financeira, valor disponível e fechamento de fatura.

Quatro histórias de usuário:
- **US1**: CRUD completo de itens da lista (P1 — MVP)
- **US2**: Perfil financeiro com histórico de saldo (P2)
- **US3**: Sugestão de compras mensais (P3)
- **US4**: Ao marcar item como comprado, oferecer subtração do valor do item do saldo disponível — somente quando saldo > 0 e valorTotal(item) ≤ saldo disponível (P3)

Stack: TypeScript + React Native com Expo SDK no Expo Go, SQLite para persistência local, sem testes automatizados.

## Technical Context

**Language/Version**: TypeScript 5 + React Native (Expo SDK 52)
**Primary Dependencies**: expo-router, expo-sqlite, react-native-paper, date-fns
**Storage**: SQLite (expo-sqlite)
**Testing**: Sem testes automatizados (Princípio V da Constituição)
**Target Platform**: iOS e Android via Expo Go
**Project Type**: mobile-app
**Performance Goals**: Listas de até 200 itens sem degradação (SC-002, SC-007)
**Constraints**: Compatível com Expo Go (sem ejeção); peso computacional mínimo
**Scale/Scope**: Single-user, dados locais, sem sincronização em nuvem

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| # | Princípio | Verificação | Status |
|---|-----------|-------------|--------|
| I | **SRP** | Cada camada isolada: `repositories/` (dados), `services/` (lógica), `contexts/` (estado), `app/` (UI) | ✅ |
| II | **Nomenclatura Expressiva** | Tipos como `TipoPreco`, `Dificuldade`, `SituacaoFinanceira`; funções `gerarSugestoes`, `valorTotal` | ✅ |
| III | **Simplicidade (KISS + YAGNI)** | Context + hooks locais em vez de Redux; `expo-sqlite` nativo; sem abstração desnecessária | ✅ |
| IV | **Camadas Claras** | `app/` → `contexts/` → `services/` → `repositories/` → `db/`; dependências fluem de fora para dentro | ✅ |
| V | **Sem Testes Automatizados** | Sem tasks de teste; acceptance scenarios verificados manualmente via quickstart.md | ✅ |
| VI | **Código Revisável** | PR review obrigatório; tipos explícitos em TypeScript documentam intenção | ✅ |

## Project Structure

### Documentation (this feature)

```text
specs/001-assistente-compras/
├── plan.md          # Este arquivo
├── research.md      # Decisões tecnológicas
├── data-model.md    # Entidades, DDL, algoritmo de sugestão
├── quickstart.md    # Setup e validação manual
├── contracts/
│   └── ui-contracts.md  # Telas, navegação, contratos de UI
└── checklists/
    └── requirements.md
```

### Source Code (repository root)

```text
assistente-compras/
├── app/                          # Camada de UI (expo-router)
│   ├── _layout.tsx               # Root layout
│   ├── (tabs)/
│   │   ├── _layout.tsx
│   │   ├── index.tsx             # Lista de Itens
│   │   ├── sugestoes.tsx         # Sugestões do Mês
│   │   └── perfil.tsx            # Perfil Financeiro
│   ├── item/
│   │   ├── novo.tsx
│   │   └── [id].tsx
│   └── historico.tsx
├── src/
│   ├── db/                       # Inicialização e DDL SQLite
│   │   └── database.ts
│   ├── repositories/             # Camada de acesso a dados
│   │   ├── itemRepository.ts
│   │   ├── perfilRepository.ts
│   │   └── historicoRepository.ts
│   ├── services/                 # Lógica de negócio
│   │   └── sugestaoService.ts
│   ├── contexts/                 # Estado global (React Context)
│   │   ├── ItemsContext.tsx
│   │   └── FinanceiroContext.tsx
│   ├── components/               # Componentes reutilizáveis
│   │   ├── ItemCard.tsx
│   │   ├── FiltroChips.tsx
│   │   └── HistoricoItem.tsx
│   └── types/
│       └── index.ts              # Tipos TypeScript globais
├── assets/
├── app.json
└── tsconfig.json
```

**Structure Decision**: Mobile app com expo-router (file-based). Separação clara entre UI (`app/`), estado (`contexts/`), lógica de negócio (`services/`), acesso a dados (`repositories/`) e banco (`db/`). Alinha com o Princípio IV (Camadas Claras).

## Complexity Tracking

*Sem violações da Constituição identificadas.*

---

## Artifacts Gerados

| Artefato | Caminho | Status |
|----------|---------|--------|
| research.md | `specs/001-assistente-compras/research.md` | ✅ |
| data-model.md | `specs/001-assistente-compras/data-model.md` | ✅ |
| contracts/ui-contracts.md | `specs/001-assistente-compras/contracts/ui-contracts.md` | ✅ |
| quickstart.md | `specs/001-assistente-compras/quickstart.md` | ✅ |

**Próximo passo**: `/speckit.tasks` para gerar o arquivo `tasks.md`.
