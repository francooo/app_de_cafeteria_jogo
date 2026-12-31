// Pelo caminho, e não por '@bah/regras': a Vercel converte tudo para .js, e o pacote aponta para .ts.
import { MISSOES, chaveMissao, lider, metrosEntre, momentoLocal, processarCheckin, semanaDe, type Resultado, type Visita } from '../../../packages/regras/src/index.js';
import { and, asc, eq, isNull, sql } from 'drizzle-orm';
import type { Banco } from './db/conexao.js';
import { cafe, checkin, emblemaGanho, missaoPaga, pessoa, pontosSemana } from './db/schema.js';

export const RAIO_METROS = 100;
/** Visita feita sem internet pode chegar até um dia depois. */
const ATRASO_MAXIMO = 86_400;

export type PedidoCheckin = {
  cafeId: string; chave: string; latitude: number; longitude: number; precisao: number;
  /** Segundos desde a visita. É relativo para o relógio errado de um aparelho não mudar o horário. */
  haSegundos: number;
};
type Pessoa = typeof pessoa.$inferSelect;
export type Confirmado = Extract<Resultado, { ok: true }>;
export type Recusa = { erro: string; status: 404 | 409 | 422; metros?: number };

const numero = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && v >= min && v <= max;

export function lerPedido(corpo: unknown): PedidoCheckin | null {
  const c = (corpo ?? {}) as Record<string, unknown>;
  const valido = typeof c.cafeId === 'string' && c.cafeId.length <= 64
    && typeof c.chave === 'string' && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(c.chave)
    && numero(c.latitude, -90, 90) && numero(c.longitude, -180, 180)
    && numero(c.precisao, 0, 1e6) && numero(c.haSegundos, 0, 1e9);
  return valido ? (c as PedidoCheckin) : null;
}

type Leitor = Pick<Banco, 'select'>;

export async function visitasDe(db: Leitor, pessoaId: string): Promise<Visita[]> {
  return db.select({
    cafeId: checkin.cafeId, bairro: cafe.bairro, latitude: cafe.latitude, longitude: cafe.longitude,
    dia: checkin.diaLocal, hora: checkin.horaLocal,
  }).from(checkin).innerJoin(cafe, eq(cafe.id, checkin.cafeId))
    .where(and(eq(checkin.pessoaId, pessoaId), isNull(checkin.apagadoEm))).orderBy(asc(checkin.visitadoEm));
}

export async function liderDaSemana(db: Leitor, dia: string): Promise<string | null> {
  const linhas = await db.select().from(pontosSemana).where(eq(pontosSemana.semana, semanaDe(dia)));
  return lider(linhas.map((l) => ({ bairro: l.bairro, pontos: l.pontos, atingidoEm: l.atingidoEm.getTime() })));
}

const pagasDe = async (db: Leitor, pessoaId: string) =>
  (await db.select().from(missaoPaga).where(eq(missaoPaga.pessoaId, pessoaId))).map((m) => `${m.missao}:${m.periodo}`);
const emblemasDe = (db: Leitor, pessoaId: string) =>
  db.select().from(emblemaGanho).where(eq(emblemaGanho.pessoaId, pessoaId)).orderBy(asc(emblemaGanho.criadoEm));

export async function progressoDe(db: Banco, pessoaId: string, agora: Date) {
  const { dia } = momentoLocal(agora);
  const [visitas, pagas, emblemas, bairroLider] = await Promise.all([
    visitasDe(db, pessoaId), pagasDe(db, pessoaId), emblemasDe(db, pessoaId), liderDaSemana(db, dia),
  ]);
  // Só as que ainda valem: o app não precisa do histórico de pagamentos.
  const valendo = new Set(MISSOES.map((m) => chaveMissao(m, dia)));
  return {
    visitas, missoesPagas: pagas.filter((p) => valendo.has(p)), lider: bairroLider,
    emblemas: emblemas.map((e) => e.emblema),
    /** Quando cada emblema foi ganho, em milissegundos. */
    ganhosEm: Object.fromEntries(emblemas.map((e) => [e.emblema, e.criadoEm.getTime()])),
  };
}

/** Zera a pessoa. As visitas ficam marcadas, para manter a trava do dia, e os pontos do bairro continuam no placar. */
export function apagarProgresso(db: Banco, pessoaId: string, agora: Date) {
  return db.transaction(async (tx) => {
    // A mesma trava do check-in: um que esteja no meio termina antes.
    await tx.select({ id: pessoa.id }).from(pessoa).where(eq(pessoa.id, pessoaId)).for('update');
    await tx.update(checkin).set({ apagadoEm: agora }).where(and(eq(checkin.pessoaId, pessoaId), isNull(checkin.apagadoEm)));
    await tx.delete(missaoPaga).where(eq(missaoPaga.pessoaId, pessoaId));
    await tx.delete(emblemaGanho).where(eq(emblemaGanho.pessoaId, pessoaId));
    const [nova] = await tx.update(pessoa).set({ xp: 0 }).where(eq(pessoa.id, pessoaId)).returning();
    return nova;
  });
}

/** Tudo ou nada, com a linha da pessoa travada: dois toques ao mesmo tempo viram uma visita só. */
export function registrarCheckin(db: Banco, pessoaId: string, p: PedidoCheckin, agora: Date) {
  return db.transaction(async (tx): Promise<{ recusa: Recusa } | { resultado: Confirmado; pessoa: Pessoa }> => {
    const recusar = (erro: string, status: Recusa['status'], metros?: number) => ({ recusa: { erro, status, metros } });
    const [eu] = await tx.select().from(pessoa).where(eq(pessoa.id, pessoaId)).for('update');
    if (!eu) return recusar('nao_encontrado', 404);

    // Reenvio do mesmo pedido: a resposta original.
    const [repetido] = await tx.select().from(checkin)
      .where(and(eq(checkin.pessoaId, pessoaId), eq(checkin.chaveIdempotencia, p.chave)));
    if (repetido) return { resultado: repetido.resultado as Confirmado, pessoa: eu };

    const [alvo] = await tx.select().from(cafe).where(and(eq(cafe.id, p.cafeId), eq(cafe.ativo, true)));
    if (!alvo) return recusar('cafe_nao_encontrado', 404);
    if (p.haSegundos > ATRASO_MAXIMO) return recusar('visita_vencida', 422);
    if (p.precisao > RAIO_METROS) return recusar('posicao_imprecisa', 422);
    const metros = metrosEntre(p, alvo);
    if (metros > RAIO_METROS) return recusar('longe', 422, Math.round(metros));

    const visitadoEm = new Date(agora.getTime() - p.haSegundos * 1000);
    const { dia, hora } = momentoLocal(visitadoEm);
    // Inclui as visitas apagadas: apagar o progresso não libera outro check-in no mesmo dia.
    const [hoje] = await tx.select({ id: checkin.id }).from(checkin)
      .where(and(eq(checkin.pessoaId, pessoaId), eq(checkin.cafeId, alvo.id), eq(checkin.diaLocal, dia)));
    if (hoje) return recusar('ja_fez_hoje', 409);

    const resultado = processarCheckin(
      {
        xp: eu.xp, visitas: await visitasDe(tx, pessoaId),
        missoesPagas: new Set(await pagasDe(tx, pessoaId)), emblemas: new Set((await emblemasDe(tx, pessoaId)).map((e) => e.emblema)),
      },
      { cafeId: alvo.id, bairro: alvo.bairro, latitude: alvo.latitude, longitude: alvo.longitude, dia, hora },
      await liderDaSemana(tx, dia),
    );
    if (!resultado.ok) return recusar(resultado.motivo, 409);

    let pontos = 0;
    for (const g of resultado.ganhos) {
      if (g.tipo === 'pontos_bairro') pontos = g.pontos;
      else if (g.tipo === 'missao') {
        await tx.insert(missaoPaga).values({ pessoaId, missao: g.id, periodo: g.chave.slice(g.id.length + 1) });
      } else if (g.tipo === 'emblema') await tx.insert(emblemaGanho).values({ pessoaId, emblema: g.id });
    }
    await tx.insert(checkin).values({
      pessoaId, cafeId: alvo.id, chaveIdempotencia: p.chave, visitadoEm, recebidoEm: agora, diaLocal: dia, horaLocal: hora,
      metodo: 'gps', precisaoMetros: p.precisao, xp: resultado.xpGanho, pontos, resultado,
    });
    await tx.insert(pontosSemana).values({ semana: semanaDe(dia), bairro: alvo.bairro, pontos, atingidoEm: agora })
      .onConflictDoUpdate({
        target: [pontosSemana.semana, pontosSemana.bairro],
        set: { pontos: sql`${pontosSemana.pontos} + excluded.pontos`, atingidoEm: agora },
      });
    const [nova] = await tx.update(pessoa).set({ xp: resultado.xpTotal }).where(eq(pessoa.id, pessoaId)).returning();
    return { resultado, pessoa: nova! };
  });
}
