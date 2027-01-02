import { createHash } from 'node:crypto';
import { and, eq, gt, inArray, lt, sql } from 'drizzle-orm';
import { Hono } from 'hono';
import { montarFalha, type Falha } from '../../../packages/regras/src/index.js';
import type { Banco } from './db/conexao.js';
import { falha } from './db/schema.js';

const DIA = 86_400_000;
const GUARDAR_DIAS = 90;
/** Erros diferentes aceitos por dia. O envio não exige login, então precisa de um teto. */
export const NOVAS_POR_DIA = 200;
const MAXIMO_POR_ENVIO = 20;

/** Iguais na mesma versão contam na mesma linha. */
const impressao = (f: Falha) => createHash('sha256')
  .update([f.origem, f.versao, f.mensagem, ...f.pilha.split('\n').slice(0, 4)].join('\n')).digest('hex');

export async function registrarFalhas(db: Banco, falhas: Falha[], agora: Date) {
  await db.delete(falha).where(lt(falha.ultimaEm, new Date(agora.getTime() - GUARDAR_DIAS * DIA)));
  const novas = await db.$count(falha, gt(falha.primeiraEm, new Date(agora.getTime() - DIA)));
  const ids = falhas.map(impressao);
  const conhecidas = new Set((await db.select({ id: falha.id }).from(falha).where(inArray(falha.id, ids))).map((l) => l.id));
  let vagas = NOVAS_POR_DIA - novas;
  for (const [i, f] of falhas.entries()) {
    const id = ids[i]!;
    if (!conhecidas.has(id) && vagas-- <= 0) continue;
    conhecidas.add(id);
    await db.insert(falha).values({ id, ...f, primeiraEm: agora, ultimaEm: agora }).onConflictDoUpdate({
      target: falha.id, set: { vezes: sql`${falha.vezes} + 1`, ultimaEm: agora, sistema: f.sistema, tela: f.tela },
    });
  }
}

/** Usada quando a própria API falha. Não pode piorar o erro: desiste em 2 segundos e nunca lança. */
export async function registrarFalhaDaApi(banco: () => Banco, erro: unknown, metodo: string, caminho: string) {
  const e = erro instanceof Error ? erro : new Error(String(erro));
  const f = montarFalha('api', {
    versao: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? 'local', sistema: `node ${process.versions.node}`,
    tela: `${metodo} ${caminho.replace(/(\/cafes\/)[^/]+/, '$1:id')}`, mensagem: e.message, pilha: e.stack,
  });
  let prazo: NodeJS.Timeout | undefined;
  await Promise.race([
    (async () => registrarFalhas(banco(), [f], new Date()))().catch(() => {}),
    new Promise((ok) => { prazo = setTimeout(ok, 2000); }),
  ]);
  clearTimeout(prazo);
}

export function criarRotasDeFalhas(banco: () => Banco, agora = () => new Date()) {
  const r = new Hono();
  // Sem login: o erro pode ser justamente no login.
  r.post('/v1/falhas', async (c) => {
    const texto = await c.req.text();
    let corpo: unknown = null;
    try { if (texto.length <= 200_000) corpo = JSON.parse(texto); } catch { /* inválido */ }
    const lista = (corpo as { falhas?: unknown } | null)?.falhas;
    if (!Array.isArray(lista) || lista.length === 0 || lista.length > MAXIMO_POR_ENVIO
      || lista.some((f) => typeof f !== 'object' || f === null)) return c.json({ erro: 'dados_invalidos' }, 400);
    await registrarFalhas(banco(), lista.map((f) => montarFalha('app', f as object)), agora());
    return c.body(null, 204);
  });
  return r;
}
