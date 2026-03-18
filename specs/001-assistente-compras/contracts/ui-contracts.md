# UI Contracts: Navegação e Telas

**Feature**: 001-assistente-compras
**Date**: 2026-03-05

Este documento define os contratos de interface da aplicação: estrutura de navegação, telas, e os dados que cada tela recebe/produz.

---

## Estrutura de Navegação (expo-router)

```
app/
├── _layout.tsx              # Root layout (PaperProvider + SQLite init)
├── (tabs)/
│   ├── _layout.tsx          # Tab navigator (3 abas)
│   ├── index.tsx            # Aba: Lista de Itens
│   ├── sugestoes.tsx        # Aba: Sugestões do Mês
│   └── perfil.tsx           # Aba: Perfil Financeiro
├── item/
│   ├── novo.tsx             # Formulário: Adicionar Item
│   └── [id].tsx             # Formulário: Editar Item
└── historico.tsx            # Tela: Histórico de Saldo
```

---

## Contrato: Tela Lista de Itens (`(tabs)/index.tsx`)

**Propósito**: Tela principal — exibir e gerenciar todos os itens.

### Dados exibidos
- Lista de `Item[]` carregada do SQLite
- Filtro ativo (badge visual)
- Status de cada item (comprado, prazo vencido)

### Ações disponíveis
| Ação | Comportamento |
|------|---------------|
| FAB "+" | Navega para `item/novo.tsx` |
| Tap no item | Navega para `item/[id].tsx` (editar) |
| Toggle "comprado" | Marca/desmarca `comprado`. Se `podeSugerirSubtracao(item, perfil)` → exibe Diálogo US4. Se saldo insuficiente → exibe aviso inline e marca comprado sem subtrair. |
| Swipe/botão excluir | Exibe diálogo de confirmação → exclui (FR-004) |
| Seletor de filtro | Altera ordenação da lista (FR-013 a FR-015) |

### Estados especiais
- Lista vazia: exibe empty state com instrução de adicionar item
- Todos comprados: exibe "Parabéns! Você já comprou todos os itens da lista." (edge case spec)
- Item com `prazo_compra` vencido: destaque visual com cor vermelha (edge case spec)
- Item com `prazo_compra` próximo (≤ 7 dias): destaque visual com cor âmbar

### Filtros disponíveis (chips/seletor)
```typescript
type FiltroOrdem =
  | 'padrao'       // criado_em DESC
  | 'dificuldade'  // dificuldade ASC
  | 'valor'        // valor ASC (mais barato primeiro)
  | 'prazo'        // prazo_compra ASC (mais urgente primeiro)
  | 'prioridade'   // prioridade ASC (0 = maior)
  | 'necessarios'; // necessario DESC, prioridade ASC
```

---

## Contrato: Diálogo US4 — Subtração de Saldo ao Comprar

**Propósito**: Ao marcar um item como comprado (US4), oferecer opcional dedução do valor do item do saldo disponível.

### Quando exibir
Somente quando `podeSugerirSubtracao(item, perfil) === true` (ver `data-model.md`):
- `item.valor > 0`
- `perfil.valor_disponivel > 0`
- `valorTotal(item) <= perfil.valor_disponivel`

### Quando NãO exibir (exibir aviso inline)
- `valorTotal(item) > perfil.valor_disponivel` → exibir mensagem:
  > "O valor disponível é menor que o valor do item. Ele não será subtraído do valor disponível."
- `item.valor == null || item.valor == 0` → sem diálogo, marca comprado silenciosamente
- `perfil.valor_disponivel <= 0` → sem diálogo, marca comprado silenciosamente

### Conteúdo do diálogo
```
Título: "Subtrair do saldo disponível?"
Mensagem: "Deseja subtrair R$ {valorTotal} do seu saldo disponível (R$ {saldoAtual})?"
Botões:
  [Sim]  → subtrai valor + INSERT HistoricoSaldo + UPDATE PerfilFinanceiro + marca comprado
  [Não]  → apenas marca comprado (sem alterar saldo)
```

### Saída
| Ação | Resultado |
|------|-----------|
| Confirmar "Sim" | Transação atômica: marca comprado + subtrai saldo + registra histórico |
| Recusar "Não" | Apenas marca comprado, saldo inalterado |

---

## Contrato: Formulário Adicionar Item (`item/novo.tsx`)

**Propósito**: Criar um novo item.

### Campos do formulário
| Campo | Componente | Validação |
|-------|-----------|-----------|
| Nome | TextInput | Obrigatório, não vazio |
| Valor (R$) | TextInput (numérico) | ≥ 0, opcional |
| Quantidade | TextInput (inteiro) | ≥ 1, padrão 1 |
| Tipo de Preço | SegmentedButtons / Select | Opcional |
| Prioridade | TextInput (inteiro) | ≥ 0, padrão 99 |
| Necessário | Switch | Padrão: Não |
| Pré-requisito | TextInput multiline | Opcional, texto livre |
| Dificuldade | SegmentedButtons / Select | Opcional |
| Prazo para Compra | DatePicker | Opcional |

### Saída
- Sucesso: INSERT em `itens`, volta para lista
- Erro de validação: mensagem inline abaixo do campo

---

## Contrato: Formulário Editar Item (`item/[id].tsx`)

**Propósito**: Editar um item existente.

### Entrada
- `id` (via route param): carrega `Item` do SQLite

### Campos
- Mesmo que "Adicionar", pré-populados com dados existentes

### Saída
- Sucesso: UPDATE em `itens`, volta para lista
- Não encontrado: redireciona para lista com erro
- Erro de validação: mensagem inline abaixo do campo

---

## Contrato: Tela Sugestões (`(tabs)/sugestoes.tsx`)

**Propósito**: Exibir sugestões de compras para o mês.

### Pré-condições para exibir sugestões
Botão "Gerar Sugestões" fica desabilitado quando:
- `perfil.valor_disponivel <= 0`
- Não há itens na lista
- Todos os itens estão marcados como comprado

### Dados exibidos
- Lista de `Item[]` sugeridos com valor total de cada um
- Total estimado da sugestão
- Saldo remanescente após sugestão
- Aviso quando total sugere mais do que o saldo (não deve ocorrer, mas fallback safety)

### Comportamento de geração
- Botão "Gerar Sugestões" aciona algoritmo de sugestão em memória (ver `data-model.md`)
- Resultado exibido imediatamente (sem persistência)

---

## Contrato: Tela Perfil Financeiro (`(tabs)/perfil.tsx`)

**Propósito**: Gerenciar dados financeiros do usuário.

### Campos editáveis
| Campo | Componente | Validação |
|-------|-----------|-----------|
| Valor Disponível (R$) | TextInput (numérico) | ≥ 0 |
| Situação Financeira | SegmentedButtons | folgado / moderado / apertado |
| Dia Fechamento de Fatura | TextInput (inteiro) | 1–31, opcional |

### Ao salvar Valor Disponível
- INSERT em `historico_saldo` (transação atômica)
- UPDATE em `perfil_financeiro`
- Exibe Snackbar de confirmação

### Link para Histórico
- Botão "Ver histórico de saldo" → navega para `historico.tsx`

---

## Contrato: Tela Histórico de Saldo (`historico.tsx`)

**Propósito**: Exibir todos os registros de `HistoricoSaldo`.

### Dados exibidos
- Lista de `HistoricoSaldo[]` ordenada por `alterado_em DESC`
- Para cada registro: valor_anterior, valor_novo (com seta →), data/hora formatada

### Sem ações de escrita
- Tela somente leitura (histórico imutável)

---

## Diagrama de Navegação

```
(tabs)/index     ←→   item/novo
     ↑           ←→   item/[id]
(tabs)/sugestoes
(tabs)/perfil    →    historico
```
