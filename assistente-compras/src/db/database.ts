import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

/** Retorna a instância do banco, inicializando se necessário. */
export function getDatabase(): SQLite.SQLiteDatabase {
  if (!db) {
    db = SQLite.openDatabaseSync('assistente_compras.db');
  }
  return db;
}

/** DDL completo. Deve ser chamado na inicialização do app ANTES dos contextos. */
export async function initDatabase(): Promise<void> {
  const database = getDatabase();

  // Removido Pragma WAL para evitar erros de cast no retorno do runAsync em alguns Androids
  // await database.runAsync('PRAGMA journal_mode = WAL'); 

  await database.runAsync(`
        CREATE TABLE IF NOT EXISTS perfil_financeiro (
            id INTEGER PRIMARY KEY,
            valor_disponivel REAL NOT NULL DEFAULT 0,
            situacao_financeira TEXT NOT NULL DEFAULT 'moderado',
            dia_fechamento_fatura INTEGER,
            atualizado_em TEXT NOT NULL
        )
    `);

  await database.runAsync(`
        CREATE TABLE IF NOT EXISTS historico_saldo (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            valor_anterior REAL NOT NULL,
            valor_novo REAL NOT NULL,
            alterado_em TEXT NOT NULL
        )
    `);

  await database.runAsync(`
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
        )
    `);

  // Garante que o perfil singleton existe
  const perfil = await database.getFirstAsync<any>(
    'SELECT id FROM perfil_financeiro WHERE id = 1'
  );
  if (!perfil) {
    await database.runAsync(
      'INSERT INTO perfil_financeiro (id, valor_disponivel, situacao_financeira, atualizado_em) VALUES (1, 0, ?, ?)',
      ['moderado', new Date().toISOString()]
    );
  }
}
