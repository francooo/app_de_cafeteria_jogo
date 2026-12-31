import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import * as schema from './schema.js';

/** Conexão dos scripts. Lê o .env.local da raiz, se existir. */
export async function comBancoDireto(fazer: (db: ReturnType<typeof abrir>) => Promise<void>) {
  const env = fileURLToPath(new URL('../../../../.env.local', import.meta.url));
  if (!process.env.DATABASE_URL_DIRETA && existsSync(env)) process.loadEnvFile(env);
  const url = process.env.DATABASE_URL_DIRETA;
  if (!url || url.includes('SUA_SENHA')) {
    console.error('Preencha DATABASE_URL_DIRETA no .env.local, com a senha do banco.');
    process.exit(1);
  }
  const cliente = new pg.Client({ connectionString: url });
  await cliente.connect();
  try { await fazer(abrir(cliente)); } finally { await cliente.end(); }
}

const abrir = (cliente: pg.Client) => drizzle(cliente, { schema });
