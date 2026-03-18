import { getDatabase } from '../db/database';
import { PerfilFinanceiro, HistoricoSaldo, SituacaoFinanceira } from '../types';

function rowToPerfil(row: Record<string, unknown>): PerfilFinanceiro {
    return {
        id: 1,
        valor_disponivel: Number(row.valor_disponivel || 0),
        situacao_financeira: String(row.situacao_financeira || 'moderado') as SituacaoFinanceira,
        dia_fechamento_fatura: row.dia_fechamento_fatura ? Number(row.dia_fechamento_fatura) : null,
        atualizado_em: String(row.atualizado_em || ''),
    };
}

export const PerfilRepository = {
    async get(): Promise<PerfilFinanceiro> {
        const db = getDatabase();
        const row = await db.getFirstAsync<Record<string, unknown>>(
            'SELECT * FROM perfil_financeiro WHERE id = 1'
        );
        if (!row) throw new Error('Perfil financeiro não encontrado');
        return rowToPerfil(row);
    },

    /** Atualiza saldo e registra histórico sequencialmente (evitando withTransactionAsync em SDKs antigos) */
    async updateSaldo(novoValor: number): Promise<void> {
        const db = getDatabase();
        const now = new Date().toISOString();
        const perfil = await this.get();

        // Operações individuais sem transaction para isolar erro de cast
        await db.runAsync(
            'INSERT INTO historico_saldo (valor_anterior, valor_novo, alterado_em) VALUES (?, ?, ?)',
            [perfil.valor_disponivel, novoValor, now]
        );
        await db.runAsync(
            'UPDATE perfil_financeiro SET valor_disponivel = ?, atualizado_em = ? WHERE id = 1',
            [novoValor, now]
        );
    },

    async updateSituacao(situacao: SituacaoFinanceira): Promise<void> {
        const db = getDatabase();
        await db.runAsync(
            'UPDATE perfil_financeiro SET situacao_financeira = ?, atualizado_em = ? WHERE id = 1',
            [situacao, new Date().toISOString()]
        );
    },

    async updateDiaFechamento(dia: number | null): Promise<void> {
        const db = getDatabase();
        await db.runAsync(
            'UPDATE perfil_financeiro SET dia_fechamento_fatura = ?, atualizado_em = ? WHERE id = 1',
            [dia, new Date().toISOString()]
        );
    },
};

export const HistoricoRepository = {
    async getAll(): Promise<HistoricoSaldo[]> {
        const db = getDatabase();
        const rows = await db.getAllAsync<Record<string, unknown>>(
            'SELECT * FROM historico_saldo ORDER BY alterado_em DESC'
        );
        return rows.map((r) => ({
            id: Number(r.id),
            valor_anterior: Number(r.valor_anterior || 0),
            valor_novo: Number(r.valor_novo || 0),
            alterado_em: String(r.alterado_em || ''),
        }));
    },
};
