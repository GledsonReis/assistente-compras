# 🛒 Assistente de Compras

Aplicativo mobile para organizar e priorizar itens que você deseja comprar, levando em conta sua situação financeira e sugerindo o melhor momento para cada compra.

## ✨ Funcionalidades

- **CRUD de Itens** — cadastre, edite, exclua e marque itens como comprados
- **Filtros e Ordenação** — prioridade, dificuldade, valor, prazo, necessidade
- **Perfil Financeiro** — defina saldo disponível, situação financeira e dia de fechamento de fatura
- **Histórico de Saldo** — acompanhe as alterações no seu saldo ao longo do tempo
- **Sugestões Inteligentes** — o app sugere quais itens comprar com base no seu perfil e orçamento
- **Subtração Automática** — ao marcar um item como comprado, o app oferece subtrair o valor do saldo

## 🛠️ Stack

| Tecnologia | Versão |
|---|---|
| Expo SDK | 54 |
| React Native | 0.81 |
| React | 19 |
| React Native Paper | 5.x (Material Design 3) |
| expo-sqlite | 16.x (SQLite local) |
| expo-router | 6.x (File-based routing) |
| TypeScript | 5.9 |
| date-fns | 4.x |

## 📁 Estrutura do Projeto

```
assistenteDeCompras/
├── assistente-compras/       # App Expo
│   ├── app/                  # Telas (file-based routing)
│   │   ├── _layout.tsx       # Root layout (providers + db init)
│   │   ├── (tabs)/           # Tab navigator
│   │   │   ├── index.tsx     # Lista de itens
│   │   │   ├── sugestoes.tsx # Sugestões de compra
│   │   │   └── perfil.tsx    # Perfil financeiro
│   │   ├── item/
│   │   │   ├── novo.tsx      # Formulário novo item
│   │   │   └── [id].tsx      # Formulário editar item
│   │   └── historico.tsx     # Histórico de saldo
│   └── src/
│       ├── components/       # ItemCard, FiltroChips, HistoricoItem
│       ├── contexts/         # ItemsContext, FinanceiroContext
│       ├── db/               # database.ts (SQLite DDL + init)
│       ├── repositories/     # itemRepository, perfilRepository
│       ├── services/         # sugestaoService
│       └── types/            # Tipos globais e utilitários
├── specs/                    # Especificações e planos
│   └── 001-assistente-compras/
└── .specify/                 # Configuração do speckit
```

## 🚀 Como Rodar

```bash
# Instalar dependências
cd assistente-compras
npm install

# Iniciar o servidor de desenvolvimento
npm start

# Abrir no Expo Go (escanear QR code)
```

> **Requisito:** [Expo Go](https://expo.dev/go) instalado no dispositivo (SDK 54).

## 📋 Roadmap

- [ ] Formatação monetária consistente
- [ ] Mensagens de erro inline nos formulários
- [ ] Loading states nos contextos
- [ ] Revisão de nomenclatura
- [ ] Limpeza de dead code

## 📄 Licença

Projeto pessoal — uso privado.
