import { getDatabase } from '../db/database';
import { Item, FiltroOrdem } from '../types';

function rowToItem(row: Record<string, unknown>): Item {
    return {
        id: Number(row.id),
        nome: String(row.nome || ''),
        valor: row.valor != null ? Number(row.valor) : null,
        quantidade: Number(row.quantidade || 1),
        tipo_preco: (row.tipo_preco as Item['tipo_preco']) ?? null,
        prioridade: Number(row.prioridade || 99),
        necessario: Number(row.necessario) === 1,
        comprado: Number(row.comprado) === 1,
        pre_requisito: row.pre_requisito ? String(row.pre_requisito) : null,
        dificuldade: (row.dificuldade as Item['dificuldade']) ?? null,
        prazo_compra: row.prazo_compra ? String(row.prazo_compra) : null,
        criado_em: String(row.criado_em || ''),
        atualizado_em: String(row.atualizado_em || ''),
    };
}

function buildOrderClause(filtro: FiltroOrdem): string {
    switch (filtro) {
        case 'dificuldade':
            return `CASE dificuldade
        WHEN 'muito_facil' THEN 1 WHEN 'facil' THEN 2 WHEN 'medio' THEN 3
        WHEN 'dificil' THEN 4 WHEN 'muito_dificil' THEN 5 ELSE 6 END ASC`;
        case 'valor':
            return 'valor ASC';
        case 'prazo':
            return 'prazo_compra ASC';
        case 'prioridade':
            return 'prioridade ASC';
        case 'necessarios':
            return 'necessario DESC, prioridade ASC';
        default:
            return 'criado_em DESC';
    }
}

export const ItemRepository = {
    async getAll(filtro: FiltroOrdem = 'padrao'): Promise<Item[]> {
        const db = getDatabase();
        const order = buildOrderClause(filtro);
        const rows = await db.getAllAsync<Record<string, unknown>>(
            `SELECT * FROM itens ORDER BY ${order}`
        );
        return rows.map(rowToItem);
    },

    async getById(id: number): Promise<Item | null> {
        const db = getDatabase();
        const row = await db.getFirstAsync<Record<string, unknown>>(
            'SELECT * FROM itens WHERE id = ?', [id]
        );
        return row ? rowToItem(row) : null;
    },

    async insert(item: Omit<Item, 'id' | 'criado_em' | 'atualizado_em'>): Promise<number> {
        const db = getDatabase();
        const now = new Date().toISOString();
        const result = await db.runAsync(
            `INSERT INTO itens
        (nome, valor, quantidade, tipo_preco, prioridade, necessario, comprado,
         pre_requisito, dificuldade, prazo_compra, criado_em, atualizado_em)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                item.nome, item.valor ?? null, item.quantidade, item.tipo_preco ?? null,
                item.prioridade, item.necessario ? 1 : 0, item.comprado ? 1 : 0,
                item.pre_requisito ?? null, item.dificuldade ?? null,
                item.prazo_compra ?? null, now, now,
            ]
        );
        return result.lastInsertRowId;
    },

    async update(id: number, item: Partial<Omit<Item, 'id' | 'criado_em'>>): Promise<void> {
        const db = getDatabase();
        const now = new Date().toISOString();

        // Busca atual para manter valores não enviados
        const atual = await this.getById(id);
        if (!atual) return;

        const merged = {
            nome: item.nome ?? atual.nome,
            valor: 'valor' in item ? (item.valor ?? null) : atual.valor,
            quantidade: item.quantidade ?? atual.quantidade,
            tipo_preco: 'tipo_preco' in item ? (item.tipo_preco ?? null) : atual.tipo_preco,
            prioridade: item.prioridade ?? atual.prioridade,
            necessario: item.necessario !== undefined ? item.necessario : atual.necessario,
            comprado: item.comprado !== undefined ? item.comprado : atual.comprado,
            pre_requisito: 'pre_requisito' in item ? (item.pre_requisito ?? null) : atual.pre_requisito,
            dificuldade: 'dificuldade' in item ? (item.dificuldade ?? null) : atual.dificuldade,
            prazo_compra: 'prazo_compra' in item ? (item.prazo_compra ?? null) : atual.prazo_compra,
        };

        await db.runAsync(
            `UPDATE itens SET
        nome = ?, valor = ?, quantidade = ?, tipo_preco = ?, prioridade = ?,
        necessario = ?, comprado = ?, pre_requisito = ?, dificuldade = ?,
        prazo_compra = ?, atualizado_em = ?
       WHERE id = ?`,
            [
                merged.nome, merged.valor, merged.quantidade, merged.tipo_preco,
                merged.prioridade, merged.necessario ? 1 : 0, merged.comprado ? 1 : 0,
                merged.pre_requisito, merged.dificuldade, merged.prazo_compra, now, id,
            ]
        );
    },

    async deleteById(id: number): Promise<void> {
        const db = getDatabase();
        await db.runAsync('DELETE FROM itens WHERE id = ?', [id]);
    },

    async toggleComprado(id: number): Promise<boolean> {
        const db = getDatabase();
        const now = new Date().toISOString();
        const row = await db.getFirstAsync<{ comprado: number }>(
            'SELECT comprado FROM itens WHERE id = ?', [id]
        );
        const novoValor = (row?.comprado || 0) === 1 ? 0 : 1;
        await db.runAsync(
            'UPDATE itens SET comprado = ?, atualizado_em = ? WHERE id = ?',
            [novoValor, now, id]
        );
        return novoValor === 1;
    },
};
