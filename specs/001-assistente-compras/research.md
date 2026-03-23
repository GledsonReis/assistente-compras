# Research: Assistente de Compras (001)

**Feature**: 001-assistente-compras
**Date**: 2026-03-05

---

## Decisão 1: Stack Principal

**Decision**: TypeScript + React Native (Expo SDK) rodando no Expo Go

**Rationale**:
- Expo Go permite testar em dispositivo físico sem build nativo, reduzindo friction de desenvolvimento.
- TypeScript garante segurança de tipos, alinhado ao Princípio II (Nomenclatura Expressiva) e Princípio VI (Código Revisável).
- React Native é amplamente suportado e tem ecossistema maduro para apps de lista.

**Alternatives considered**:
- Flutter: curva de aprendizado maior, Dart não é a linguagem preferida do time.
- React Native CLI puro: sem benefícios adicionais para esta fase, adiciona complexidade de configuração.

---

## Decisão 2: Banco de Dados

**Decision**: SQLite via `expo-sqlite` (API nativa Expo)

**Rationale**:
- Soluções locais sem servidor, zero overhead de configuração.
- `expo-sqlite` é a biblioteca oficial do Expo, compatível com Expo Go sem ejeção.
- Suporta transações ACID — essencial para garantir integridade do histórico de saldo (FR-017).

**Alternatives considered**:
- AsyncStorage: persiste apenas strings, não suporta queries relacionais.
- WatermelonDB: poderoso, mas adiciona complexidade desnecessária para este volume de dados (Princípio III).
- MMKV: chave-valor, sem suporte a queries complexas necessárias para filtros (FR-013).

---

## Decisão 3: Biblioteca de UI

**Decision**: `react-native-paper` (Material Design 3)

**Rationale**:
- Componentes prontos com visual agradável (Cards, FAB, Chips, Dialogs, Snackbars).
- Suporte nativo a temas claro/escuro.
- Compatível com Expo Go sem configuração nativa adicional.
- Leve: não exige bridge nativo adicional.

**Alternatives considered**:
- NativeBase/GlueStack: mais pesado, menos compatível com Expo Go sem config extra.
- Tamagui: poderoso, mas adiciona compilador — complexidade desnecessária (Princípio III).
- UI puro sem lib: sacrifica qualidade visual, contra os objetivos da spec.

---

## Decisão 4: Navegação

**Decision**: `expo-router` (file-based routing)

**Rationale**:
- Integração nativa com Expo SDK, sem configuração adicional.
- File-based routing alinha com Princípio IV (Camadas Claras): estrutura de pastas reflete as telas.
- Suporta tabs e stacks nativamente.

**Alternatives considered**:
- React Navigation diretamente: mais verboso, sem benefícios adicionais.

---

## Decisão 5: Gestão de Estado

**Decision**: React Context + hooks locais (sem Redux/Zustand)

**Rationale**:
- App simples, single-user — estado global mínimo necessário (Princípio III: KISS).
- Contextos específicos por domínio: `ItemsContext`, `FinanceiroContext`.
- Evita overhead de libraries de estado.

**Alternatives considered**:
- Zustand: boa opção, mas desnecessário para este escopo.
- Redux: excessivamente complexo para este projeto.

---

## Decisão 6: Formatação de Moeda e Datas

**Decision**: `Intl.NumberFormat` (nativo JS/TS) para moeda + `date-fns` para datas

**Rationale**:
- `Intl.NumberFormat` com locale `pt-BR` formata R$ nativamente, sem dependência externa.
- `date-fns` é leve, tree-shakeable, e fornece funções de cálculo de diferença de datas para a lógica de prazo de compra.

**Alternatives considered**:
- `moment.js`: descontinuado e pesado.
- `dayjs`: boa alternativa, mas `date-fns` tem suporte a TypeScript mais completo.

---

## Decisão 7: Sem Testes Automatizados

**Decision**: Alinhado ao Princípio V da Constituição — zero infra de testes nesta versão.

**Rationale**: Restrição de escopo deliberada. Acceptance scenarios verificados manualmente.

---

## Resumo de Dependências

| Lib | Versão | Propósito |
|-----|--------|-----------|
| `expo` | SDK 54 | Base do projeto |
| `expo-router` | ~6.0 | Navegação (file-based routing) |
| `expo-sqlite` | ~16.0 | Banco de dados local |
| `react-native-paper` | ^5.15 | Componentes UI (Material Design 3) |
| `date-fns` | ^4.1 | Manipulação de datas |
| `react` | 19.1 | Runtime React |
| `react-native` | 0.81 | Runtime React Native |
| TypeScript | ~5.9 | Tipagem estática |

