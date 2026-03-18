# Data Model: Assistente de Compras (001)

**Input**: spec.md entities + edge cases
**Date**: 2026-03-05

---

## Entidades

### 1. `Item`

Unidade central da lista de compras.

| Campo | Tipo SQLite | TypeScript Type | Nullable | Descrição |
|-------|-------------|-----------------|----------|-----------|
| `id` | INTEGER PK AUTOINCREMENT | `number` | ❌ | Identificador único |
| `nome` | TEXT NOT NULL | `string` | ❌ | Nome do item (obrigatório — FR-001) |
| `valor` | REAL | `number \| null` | ✅ | Valor unitário em R$ |
| `quantidade` | INTEGER DEFAULT 1 | `number` | ❌ | Quantidade desejada |
| `tipo_preco` | TEXT | `TipoPreco \| null` | ✅ | Enum de percepção de preço |
| `prioridade` | INTEGER DEFAULT 99 | `number` | ❌ | 0 = mais prioritário |
| `necessario` | INTEGER DEFAULT 0 | `boolean` | ❌ | 1 = Sim, 0 = Não |
| `comprado` | INTEGER DEFAULT 0 | `boolean` | ❌ | 1 = Sim, 0 = Não (FR-009) |
| `pre_requisito` | TEXT | `string \| null` | ✅ | Texto livre (FR-012) |
| `dificuldade` | TEXT | `Dificuldade \| null` | ✅ | Enum de dificuldade de compra |
| `prazo_compra` | TEXT | `string \| null` | ✅ | ISO 8601 (YYYY-MM-DD) |
| `criado_em` | TEXT NOT NULL | `string` | ❌ | ISO 8601 timestamp |
| `atualizado_em` | TEXT NOT NULL | `string` | ❌ | ISO 8601 timestamp |

**Enums TypeScript**:

```typescript
type TipoPreco = 'muito_barato' | 'barato' | 'normal' | 'caro' | 'muito_caro';
type Dificuldade = 'muito_facil' | 'facil' | 'medio' | 'dificil' | 'muito_dificil';
```

**Regras de validação**:
- `nome` DEVE ter ao menos 1 caractere não-espaço (edge case: impedir salvar sem nome).
- `quantidade` DEVE ser ≥ 1.
- `prioridade` DEVE ser ≥ 0.
- `prazo_compra` quando preenchido DEVE ser uma data válida no futuro ou passado (edge case: prazo vencido = alerta vermelho visual, não impedimento de salvar).
- `valor` DEVE ser ≥ 0 quando preenchido.

**Valor total calculado** (não persiste, calculado em memória):

```typescript
const valorTotal = (item: Item): number =>
  (item.valor ?? 0) * item.quantidade;
```

---

### 2. `PerfilFinanceiro`

Configurações financeiras do usuário. Existe sempre uma única linha (singleton — `id = 1`).

| Campo | Tipo SQLite | TypeScript Type | Nullable | Descrição |
|-------|-------------|-----------------|----------|-----------|
| `id` | INTEGER PK | `number` | ❌ | Sempre 1 (singleton) |
| `valor_disponivel` | REAL DEFAULT 0 | `number` | ❌ | Saldo em R$ (FR-016) |
| `situacao_financeira` | TEXT DEFAULT 'moderado' | `SituacaoFinanceira` | ❌ | Enum da situação atual |
| `dia_fechamento_fatura` | INTEGER | `number \| null` | ✅ | Dia do mês (1–31, FR-020) |
| `atualizado_em` | TEXT NOT NULL | `string` | ❌ | ISO 8601 timestamp |

**Enums TypeScript**:

```typescript
type SituacaoFinanceira = 'folgado' | 'moderado' | 'apertado';
```

**Regras de validação**:
- `valor_disponivel` DEVE ser ≥ 0 (edge case: sugestão não disponível se ≤ 0).
- `dia_fechamento_fatura` DEVE estar entre 1 e 31 quando preenchido.

---

### 3. `HistoricoSaldo`

Registro imutável de cada alteração do `valor_disponivel` (FR-017).

| Campo | Tipo SQLite | TypeScript Type | Nullable | Descrição |
|-------|-------------|-----------------|----------|-----------|
| `id` | INTEGER PK AUTOINCREMENT | `number` | ❌ | Identificador único |
| `valor_anterior` | REAL NOT NULL | `number` | ❌ | Saldo antes da alteração |
| `valor_novo` | REAL NOT NULL | `number` | ❌ | Saldo após a alteração |
| `alterado_em` | TEXT NOT NULL | `string` | ❌ | ISO 8601 timestamp |

**Regras**:
- Nenhuma linha de `HistoricoSaldo` pode ser deletada (imutabilidade do histórico — SC-003).
- Inserção DEVE ocorrer na mesma transação SQLite que atualiza `PerfilFinanceiro.valor_disponivel`.

---

## Relacionamentos

```
PerfilFinanceiro (1) ──── (N) HistoricoSaldo
Item (standalone, sem FK externa nesta versão)
```

---

## DDL SQLite

```sql
CREATE TABLE IF NOT EXISTS perfil_financeiro (
  id INTEGER PRIMARY KEY,
  valor_disponivel REAL NOT NULL DEFAULT 0,
  situacao_financeira TEXT NOT NULL DEFAULT 'moderado',
  dia_fechamento_fatura INTEGER,
  atualizado_em TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS historico_saldo (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  valor_anterior REAL NOT NULL,
  valor_novo REAL NOT NULL,
  alterado_em TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS itens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  valor REAL,
  quantidade INTEGER NOT NULL DEFAULT 1,
  tipo_preco TEXT,
  prioridade INTEGER NOT NULL DEFAULT 99,
  necessario INTEGER NOT NULL DEFAULT 0,
  comprado INTEGER NOT NULL DEFAULT 0,
  pre_requisito TEXT,
  dificuldade TEXT,
  prazo_compra TEXT,
  criado_em TEXT NOT NULL,
  atualizado_em TEXT NOT NULL
);
```

---

## State Transitions

### Item.comprado

```
[comprado: false] ──→ marcarComoComprado() ──→ [comprado: true]
                                ↓
             podeSugerirSubtracao(item, perfil)?
               ├── NÃO → apenas marca comprado
               └── SIM → exibe diálogo de confirmação
                             ├── Usuário confirma → subtrai valorTotal(item) do saldo
                             │                      + INSERT HistoricoSaldo
                             │                      + UPDATE PerfilFinanceiro
                             └── Usuário recusa  → apenas marca comprado
```

**Regra `podeSugerirSubtracao`**: retorna `true` somente quando TODAS as condições forem satisfeitas:
1. `item.valor != null && item.valor > 0`
2. `perfil.valor_disponivel > 0`
3. `valorTotal(item) <= perfil.valor_disponivel`

Quando falha na condição 3 (saldo insuficiente), exibir aviso inline:
> "O valor disponível é menor que o valor do item. Ele não será subtraído do valor disponível."

### PerfilFinanceiro.valor_disponivel

```
[valor: X] → (usuário altera para Y) → INSERT HistoricoSaldo(X, Y) + UPDATE PerfilFinanceiro(Y)
                                         ↑ transação atômica

[valor: X] → (US4: item comprado e confirmado) → INSERT HistoricoSaldo(X, X - valorTotal(item))
                                                   + UPDATE PerfilFinanceiro(X - valorTotal(item))
                                                   ↑ mesma transação atômica
```

---

## Lógica de Sugestão (Algoritmo)

```typescript
function gerarSugestoes(itens: Item[], perfil: PerfilFinanceiro): Item[] {
  let candidatos = itens.filter(i => !i.comprado);

  // Filtrar por situação
  if (perfil.situacao_financeira === 'apertado') {
    candidatos = candidatos.filter(i => i.necessario);
  }

  // Ordenar: prioridade (asc) → prazo urgência (asc) → valor (asc)
  const hoje = new Date();
  const diasParaFechamento = calcularDiasParaFechamento(perfil.dia_fechamento_fatura);

  candidatos.sort((a, b) => {
    // 1. Necessário primeiro (se moderado)
    if (perfil.situacao_financeira === 'moderado') {
      if (a.necessario !== b.necessario) return a.necessario ? -1 : 1;
    }
    // 2. Prazo urgente (vence antes do fechamento)
    const aUrgente = isPrazoUrgente(a.prazo_compra, diasParaFechamento);
    const bUrgente = isPrazoUrgente(b.prazo_compra, diasParaFechamento);
    if (aUrgente !== bUrgente) return aUrgente ? -1 : 1;
    // 3. Prioridade numérica
    if (a.prioridade !== b.prioridade) return a.prioridade - b.prioridade;
    // 4. Menor valor
    return (a.valor ?? 0) - (b.valor ?? 0);
  });

  // Selecionar itens dentro do orçamento
  let saldoRestante = perfil.valor_disponivel;
  return candidatos.filter(item => {
    const custo = valorTotal(item);
    if (saldoRestante >= custo) {
      saldoRestante -= custo;
      return true;
    }
    return false;
  });
}
```
