import { readFileSync } from 'node:fs';
import { sql } from 'drizzle-orm';
import type { Banco } from './conexao.js';
import { cafe } from './schema.js';

/** Insere ou atualiza pelo id. Não mexe em `ativo`, para não reabrir um café já marcado como fechado. */
export async function carregarCafes(db: Banco): Promise<number> {
  const arquivo = new URL('../../../../design/dados/cafeterias.json', import.meta.url);
  const lista = JSON.parse(readFileSync(arquivo, 'utf8')) as (typeof cafe.$inferInsert)[];
  const linhas = lista.map(({ id, nome, bairro, endereco, latitude, longitude }) =>
    ({ id, nome, bairro, endereco, latitude, longitude }));
  await db.insert(cafe).values(linhas).onConflictDoUpdate({
    target: cafe.id,
    set: {
      nome: sql`excluded.nome`, bairro: sql`excluded.bairro`, endereco: sql`excluded.endereco`,
      latitude: sql`excluded.latitude`, longitude: sql`excluded.longitude`,
    },
  });
  return linhas.length;
}
