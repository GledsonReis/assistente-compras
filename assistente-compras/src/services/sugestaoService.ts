import { Item, PerfilFinanceiro, valorTotal } from '../types';

/** Calcula dias até o fechamento da fatura a partir de hoje */
export function calcularDiasParaFechamento(diaFechamento: number | null): number | null {
    if (!diaFechamento) return null;
    const hoje = new Date();
    const fechamento = new Date(hoje.getFullYear(), hoje.getMonth(), diaFechamento);
    if (fechamento < hoje) {
        fechamento.setMonth(fechamento.getMonth() + 1);
    }
    return Math.ceil((fechamento.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
}

/** Retorna true se o item tem prazo urgente (antes do fechamento da fatura ou ≤ 7 dias) */
export function isPrazoUrgente(
    prazo: string | null,
    diasParaFechamento: number | null
): boolean {
    if (!prazo) return false;
    const diasAte = Math.ceil(
        (new Date(prazo + 'T00:00:00').getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diasAte < 0) return true; // vencido também é urgente para sugestão
    const limite = diasParaFechamento ?? 7;
    return diasAte <= limite;
}

/** Verifica se há condições para gerar sugestões */
export function podeSugerirSugestoes(itens: Item[], perfil: PerfilFinanceiro): boolean {
    if (perfil.valor_disponivel <= 0) return false;
    const naoComprados = itens.filter((i) => !i.comprado);
    return naoComprados.length > 0;
}

/** Determina se deve oferecer subtração de saldo ao marcar item como comprado (US4) */
export function podeSugerirSubtracao(item: Item, perfil: PerfilFinanceiro): boolean {
    const custo = valorTotal(item);
    return custo > 0 && perfil.valor_disponivel > 0 && custo <= perfil.valor_disponivel;
}

/** Gera a lista de itens sugeridos para compra no mês */
export function gerarSugestoes(itens: Item[], perfil: PerfilFinanceiro): Item[] {
    let candidatos = itens.filter((i) => !i.comprado);

    if (perfil.situacao_financeira === 'apertado') {
        candidatos = candidatos.filter((i) => i.necessario);
    }

    const diasParaFechamento = calcularDiasParaFechamento(perfil.dia_fechamento_fatura);

    candidatos.sort((a, b) => {
        if (perfil.situacao_financeira === 'moderado') {
            if (a.necessario !== b.necessario) return a.necessario ? -1 : 1;
        }
        const aUrgente = isPrazoUrgente(a.prazo_compra, diasParaFechamento);
        const bUrgente = isPrazoUrgente(b.prazo_compra, diasParaFechamento);
        if (aUrgente !== bUrgente) return aUrgente ? -1 : 1;
        if (a.prioridade !== b.prioridade) return a.prioridade - b.prioridade;
        return (a.valor ?? 0) - (b.valor ?? 0);
    });

    let saldoRestante = perfil.valor_disponivel;
    return candidatos.filter((item) => {
        const custo = valorTotal(item);
        if (saldoRestante >= custo) {
            saldoRestante -= custo;
            return true;
        }
        return false;
    });
}
