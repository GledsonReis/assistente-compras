// Tipos globais da aplicação — Assistente de Compras

export type TipoPreco = 'muito_barato' | 'barato' | 'normal' | 'caro' | 'muito_caro';

export const TIPO_PRECO_LABELS: Record<TipoPreco, string> = {
    muito_barato: 'Muito Barato',
    barato: 'Barato',
    normal: 'Normal',
    caro: 'Caro',
    muito_caro: 'Muito Caro',
};

export type Dificuldade = 'muito_facil' | 'facil' | 'medio' | 'dificil' | 'muito_dificil';

export const DIFICULDADE_LABELS: Record<Dificuldade, string> = {
    muito_facil: 'Muito Fácil',
    facil: 'Fácil',
    medio: 'Médio',
    dificil: 'Difícil',
    muito_dificil: 'Muito Difícil',
};

export const DIFICULDADE_ORDER: Record<Dificuldade, number> = {
    muito_facil: 1,
    facil: 2,
    medio: 3,
    dificil: 4,
    muito_dificil: 5,
};

export type SituacaoFinanceira = 'folgado' | 'moderado' | 'apertado';

export const SITUACAO_LABELS: Record<SituacaoFinanceira, string> = {
    folgado: 'Folgado',
    moderado: 'Moderado',
    apertado: 'Apertado',
};

export type FiltroOrdem =
    | 'padrao'
    | 'dificuldade'
    | 'valor'
    | 'prazo'
    | 'prioridade'
    | 'necessarios';

export interface Item {
    id: number;
    nome: string;
    valor: number | null;
    quantidade: number;
    tipo_preco: TipoPreco | null;
    prioridade: number;
    necessario: boolean;
    comprado: boolean;
    pre_requisito: string | null;
    dificuldade: Dificuldade | null;
    prazo_compra: string | null; // ISO 8601: YYYY-MM-DD
    criado_em: string;
    atualizado_em: string;
}

export interface PerfilFinanceiro {
    id: 1;
    valor_disponivel: number;
    situacao_financeira: SituacaoFinanceira;
    dia_fechamento_fatura: number | null;
    atualizado_em: string;
}

export interface HistoricoSaldo {
    id: number;
    valor_anterior: number;
    valor_novo: number;
    alterado_em: string;
}

// --- Funções utilitárias ---

/** Valor total de um item (valor × quantidade) */
export function valorTotal(item: Pick<Item, 'valor' | 'quantidade'>): number {
    return (item.valor ?? 0) * item.quantidade;
}

/** Formata um número como moeda brasileira (R$) */
export function formatarMoeda(valor: number): string {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    }).format(valor);
}

/** Retorna true se a data ISO (YYYY-MM-DD) está vencida (antes de hoje) */
export function prazoVencido(prazo: string | null): boolean {
    if (!prazo) return false;
    return new Date(prazo + 'T00:00:00') < new Date(new Date().toDateString());
}

/** Retorna true se o prazo está a ≤ diasLimite dias */
export function prazoProximo(prazo: string | null, diasLimite = 7): boolean {
    if (!prazo) return false;
    const hoje = new Date();
    const dataPrazo = new Date(prazo + 'T00:00:00');
    const diff = (dataPrazo.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24);
    return diff >= 0 && diff <= diasLimite;
}
