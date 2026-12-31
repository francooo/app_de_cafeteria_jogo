import { fileURLToPath } from 'node:url';
import { PGlite } from '@electric-sql/pglite';
import { drizzle as comPg } from 'drizzle-orm/node-postgres';
import { migrate as migrarPg } from 'drizzle-orm/node-postgres/migrator';
import { drizzle as comPglite } from 'drizzle-orm/pglite';
import { migrate as migrarPglite } from 'drizzle-orm/pglite/migrator';
import pg from 'pg';
import type { Banco } from '../src/db/conexao.js';
import * as schema from '../src/db/schema.js';

const migrationsFolder = fileURLToPath(new URL('../migracoes', import.meta.url));

/**
 * Banco em memória, com uma conexão só. Com BANCO_DE_TESTE, usa um Postgres de verdade,
 * com várias conexões: é o que prova os envios ao mesmo tempo.
 */
export async function abrirBancoDeTeste(): Promise<Banco> {
  const url = process.env.BANCO_DE_TESTE;
  if (!url) {
    const db = comPglite(new PGlite(), { schema });
    await migrarPglite(db, { migrationsFolder });
    return db as unknown as Banco;
  }
  // Os testes apagam as tabelas: nunca podem apontar para o banco do jogo.
  const { hostname, pathname } = new URL(url);
  if (!['localhost', '127.0.0.1'].includes(hostname) || pathname !== '/bah_teste') throw new Error('BANCO_DE_TESTE precisa ser local e se chamar bah_teste');
  const db = comPg(new pg.Pool({ connectionString: url, max: 20 }), { schema });
  await migrarPg(db, { migrationsFolder });
  return db as unknown as Banco;
}
