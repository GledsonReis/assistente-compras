# Quickstart: Assistente de Compras (001)

**Date**: 2026-03-05

Guia para configurar e rodar o projeto localmente no Expo Go.

---

## Pré-requisitos

- Node.js >= 18
- npm ou yarn
- Expo Go instalado no dispositivo (iOS/Android) ou simulador
- Expo CLI: `npm install -g expo-cli` *(opcional, o npx funciona também)*

---

## Setup Inicial

```bash
# 1. Criar o projeto Expo
npx create-expo-app@latest assistente-compras --template blank-typescript
cd assistente-compras

# 2. Instalar dependências
npx expo install expo-sqlite expo-router react-native-paper react-native-safe-area-context react-native-vector-icons date-fns

# 3. Instalar devDependencies de qualidade
npm install --save-dev typescript @types/react @types/react-native
```

---

## Estrutura de Pastas

```
assistente-compras/
├── app/
│   ├── _layout.tsx
│   ├── (tabs)/
│   │   ├── _layout.tsx
│   │   ├── index.tsx          # Lista de Itens
│   │   ├── sugestoes.tsx      # Sugestões do Mês
│   │   └── perfil.tsx         # Perfil Financeiro
│   ├── item/
│   │   ├── novo.tsx
│   │   └── [id].tsx
│   └── historico.tsx
├── src/
│   ├── db/
│   │   ├── database.ts        # Inicialização SQLite + DDL
│   │   └── migrations.ts      # Migrações futuras
│   ├── repositories/
│   │   ├── itemRepository.ts
│   │   ├── perfilRepository.ts
│   │   └── historicoRepository.ts
│   ├── services/
│   │   └── sugestaoService.ts # Algoritmo de sugestão
│   ├── contexts/
│   │   ├── ItemsContext.tsx
│   │   └── FinanceiroContext.tsx
│   ├── components/
│   │   ├── ItemCard.tsx
│   │   ├── FiltroChips.tsx
│   │   └── HistoricoItem.tsx
│   └── types/
│       └── index.ts           # Tipos TypeScript globais
├── assets/
├── app.json
└── tsconfig.json
```

---

## Rodar o Projeto

```bash
# Iniciar servidor de desenvolvimento
npx expo start

# Escanear QR Code com Expo Go no dispositivo
# Ou pressionar 'i' para simulador iOS / 'a' para Android
```

---

## Validação Manual (Acceptance Scenarios)

Ao finalizar cada User Story, verificar manualmente:

### US1 — Lista de Itens
1. Adicionar item com todos os campos → aparece na lista
2. Editar o item → mudanças refletidas
3. Marcar como comprado → diferenciação visual
4. Excluir com confirmação → item removido
5. Aplicar filtro → lista reordenada

### US2 — Perfil Financeiro
1. Informar saldo → histórico registrado
2. Alterar situação → persiste após fechar app
3. Visualizar histórico → todos os registros presentes

### US3 — Sugestões
1. Gerar sugestão com situação "apertado" → apenas necessários
2. Gerar sugestão com saldo R$0 → botão desabilitado
3. Verificar total sugerido ≤ saldo disponível

### US4 — Subtração de saldo ao comprar
1. Item com `valor = 50`, saldo = R$200: marcar como comprado → diálogo aparece
2. Confirmar "Sim" → saldo atualizado para R$150 + histórico registrado
3. Marcar como comprado e clicar "Não" → saldo inalterado
4. Item com `valor = 300`, saldo = R$200: marcar como comprado → aviso inline exibido, sem diálogo
5. Item sem valor preenchido: marcar como comprado → sem diálogo, apenas marca

