import { drizzle } from 'drizzle-orm/node-postgres';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import pg from 'pg';
import * as schema from './schema.js';

export type Banco = PgDatabase<PgQueryResultHKT, typeof schema>;

let banco: Banco | undefined;

/** Abre a conexão só no primeiro uso, para /v1/saude funcionar mesmo sem banco. */
export function obterBanco(): Banco {
  if (!banco) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error('Falta DATABASE_URL');
    const pool = new pg.Pool({ connectionString: url, max: 5, idleTimeoutMillis: 5_000 });
    // Sem isto, uma conexão ociosa encerrada pelo Neon derrubaria o processo.
    pool.on('error', (e) => console.error('conexão ociosa encerrada:', e.message));
    banco = drizzle(pool, { schema }) as unknown as Banco;
  }
  return banco;
}
