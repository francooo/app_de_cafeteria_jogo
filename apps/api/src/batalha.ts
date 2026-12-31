// Pelo caminho, e não por '@bah/regras': veja checkin.ts.
import { eq } from 'drizzle-orm';
import { momentoLocal, placar, semanaDe } from '../../../packages/regras/src/index.js';
import type { Banco } from './db/conexao.js';
import { pontosSemana } from './db/schema.js';

async function placarDe(db: Banco, semana: string) {
  const linhas = await db.select().from(pontosSemana).where(eq(pontosSemana.semana, semana));
  // Já em ordem, com o desempate resolvido: o app só mostra.
  return placar(linhas.map((l) => ({ bairro: l.bairro, pontos: l.pontos, atingidoEm: l.atingidoEm.getTime() })))
    .map(({ bairro, pontos }) => ({ bairro, pontos }));
}

export async function batalhaDe(db: Banco, agora: Date) {
  const semana = semanaDe(momentoLocal(agora).dia);
  const domingo = new Date(Date.parse(`${semana}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);
  const passada = semanaDe(domingo);
  const [atual, anterior] = await Promise.all([placarDe(db, semana), placarDe(db, passada)]);
  return { semana, placar: atual, anterior: { semana: passada, placar: anterior } };
}
