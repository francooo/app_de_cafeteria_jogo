import { createHash, randomBytes } from 'node:crypto';
import { and, asc, eq, gt, isNull, lt } from 'drizzle-orm';
import { Hono } from 'hono';
import { createMiddleware } from 'hono/factory';
import { batalhaDe } from './batalha.js';
import { apagarProgresso, lerPedido, progressoDe, registrarCheckin } from './checkin.js';
import type { Banco } from './db/conexao.js';
import { cafe, pessoa, problemaCafe, sessao } from './db/schema.js';
import type { ContaGoogle, VerificarGoogle } from './google.js';

const DIAS_DE_SESSAO = 90;
/** Mesma lista de BAIRROS_BATALHA em packages/regras; um teste garante que não se separem. */
export const TIMES: readonly string[] = [
  'Bom Fim', 'Cidade Baixa', 'Centro Histórico', 'Moinhos de Vento',
  'Auxiliadora', 'Rio Branco', 'Menino Deus', 'São Geraldo',
];
/** Os cinco da tela 41. */
export const AVATARES: readonly string[] = ['perfil', 'rafa', 'juca', 'marina', 'lia'];
const MOTIVOS: readonly string[] = problemaCafe.motivo.enumValues;
const hash = (token: string) => createHash('sha256').update(token).digest('hex');

type Pessoa = typeof pessoa.$inferSelect;
type Variaveis = { Variables: { eu: Pessoa; tokenHash: string } };

const publica = ({ id, email, nome, time, avatar, xp, avisaMissoes, avisaBatalha }: Pessoa) =>
  ({ id, email, nome, time, avatar, xp, avisaMissoes, avisaBatalha, cadastroCompleto: nome !== null && time !== null });

async function entrarComGoogle(db: Banco, conta: ContaGoogle): Promise<Pessoa | null> {
  const [porSub] = await db.select().from(pessoa).where(eq(pessoa.googleSub, conta.sub));
  if (porSub) return porSub;
  // Mesmo e-mail, já verificado pelo Google: liga à conta existente, se ela ainda não tiver outra conta Google.
  const [criada] = await db.insert(pessoa).values({ email: conta.email, googleSub: conta.sub })
    .onConflictDoNothing().returning();
  if (criada) return criada;
  const [existente] = await db.select().from(pessoa).where(eq(pessoa.email, conta.email));
  if (existente?.googleSub === conta.sub) return existente; // dois toques ao mesmo tempo
  if (!existente || existente.googleSub) return null; // o e-mail já é de outra conta Google
  const [ligada] = await db.update(pessoa).set({ googleSub: conta.sub }).where(eq(pessoa.id, existente.id)).returning();
  return ligada!;
}

export function criarRotas(banco: () => Banco, verificarGoogle: VerificarGoogle, agora = () => new Date()) {
  const r = new Hono<Variaveis>();

  const logado = createMiddleware<Variaveis>(async (c, next) => {
    const token = /^Bearer ([\w-]{43})$/.exec(c.req.header('Authorization') ?? '')?.[1];
    if (!token) return c.json({ erro: 'nao_autenticado' }, 401);
    const tokenHash = hash(token);
    const [linha] = await banco().select({ pessoa }).from(sessao)
      .innerJoin(pessoa, eq(pessoa.id, sessao.pessoaId))
      .where(and(eq(sessao.tokenHash, tokenHash), gt(sessao.expiraEm, new Date())));
    if (!linha) return c.json({ erro: 'nao_autenticado' }, 401);
    c.set('eu', linha.pessoa);
    c.set('tokenHash', tokenHash);
    c.header('Cache-Control', 'no-store');
    await next();
  });

  r.post('/v1/auth/google', async (c) => {
    const corpo: unknown = await c.req.json().catch(() => null);
    const idToken = (corpo as { idToken?: unknown } | null)?.idToken;
    if (typeof idToken !== 'string' || idToken.length > 4096) return c.json({ erro: 'dados_invalidos' }, 400);
    const conta = await verificarGoogle(idToken);
    if (!conta) return c.json({ erro: 'google_recusado' }, 401);

    const eu = await entrarComGoogle(banco(), conta);
    if (!eu) return c.json({ erro: 'conta_em_conflito' }, 409);
    const token = randomBytes(32).toString('base64url');
    const expiraEm = new Date(Date.now() + DIAS_DE_SESSAO * 86_400_000);
    // Aproveita a entrada para apagar sessões vencidas, de qualquer pessoa.
    await banco().delete(sessao).where(lt(sessao.expiraEm, new Date()));
    await banco().insert(sessao).values({ tokenHash: hash(token), pessoaId: eu.id, expiraEm });
    c.header('Cache-Control', 'no-store');
    return c.json({ token, expiraEm, pessoa: publica(eu) });
  });

  r.post('/v1/auth/sair', logado, async (c) => {
    await banco().delete(sessao).where(eq(sessao.tokenHash, c.get('tokenHash')));
    return c.body(null, 204);
  });

  r.get('/v1/eu', logado, (c) => c.json({ pessoa: publica(c.get('eu')) }));

  r.patch('/v1/eu', logado, async (c) => {
    const corpo = ((await c.req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
    const mudancas: Partial<Pick<Pessoa, 'nome' | 'time' | 'avatar' | 'avisaMissoes' | 'avisaBatalha'>> = {};
    if (corpo.nome !== undefined) {
      const nome = typeof corpo.nome === 'string' ? corpo.nome.normalize('NFC').trim().replace(/\s+/g, ' ') : '';
      const letras = [...nome].length;
      if (letras < 2 || letras > 14 || /\p{C}/u.test(nome)) return c.json({ erro: 'nome_invalido' }, 400);
      mudancas.nome = nome;
    }
    if (corpo.time !== undefined) {
      if (typeof corpo.time !== 'string' || !TIMES.includes(corpo.time)) return c.json({ erro: 'time_invalido' }, 400);
      mudancas.time = corpo.time;
    }
    if (corpo.avatar !== undefined) {
      if (typeof corpo.avatar !== 'string' || !AVATARES.includes(corpo.avatar)) return c.json({ erro: 'avatar_invalido' }, 400);
      mudancas.avatar = corpo.avatar;
    }
    for (const chave of ['avisaMissoes', 'avisaBatalha'] as const) {
      const valor = corpo[chave];
      if (valor === undefined) continue;
      if (typeof valor !== 'boolean') return c.json({ erro: 'dados_invalidos' }, 400);
      mudancas[chave] = valor;
    }
    if (Object.keys(mudancas).length === 0) return c.json({ erro: 'dados_invalidos' }, 400);
    const [nova] = await banco().update(pessoa).set(mudancas).where(eq(pessoa.id, c.get('eu').id)).returning();
    if (!nova) return c.json({ erro: 'nao_autenticado' }, 401); // conta excluída neste instante
    return c.json({ pessoa: publica(nova) });
  });

  r.get('/v1/eu/progresso', logado, async (c) => c.json(await progressoDe(banco(), c.get('eu').id, agora())));

  // Tela 44.
  r.delete('/v1/eu/progresso', logado, async (c) => {
    const nova = await apagarProgresso(banco(), c.get('eu').id, agora());
    if (!nova) return c.json({ erro: 'nao_autenticado' }, 401);
    return c.json({ pessoa: publica(nova) });
  });

  // Tela 45. Leva junto sessões, visitas, missões e emblemas; os avisos sobre cafés ficam, sem o nome da pessoa.
  r.delete('/v1/eu', logado, async (c) => {
    await banco().delete(pessoa).where(eq(pessoa.id, c.get('eu').id));
    return c.body(null, 204);
  });

  r.get('/v1/batalha', logado, async (c) => c.json(await batalhaDe(banco(), agora())));

  r.post('/v1/checkins', logado, async (c) => {
    const pedido = lerPedido(await c.req.json().catch(() => null));
    if (!pedido) return c.json({ erro: 'dados_invalidos' }, 400);
    const r = await registrarCheckin(banco(), c.get('eu').id, pedido, agora());
    if ('recusa' in r) return c.json({ erro: r.recusa.erro, metros: r.recusa.metros }, r.recusa.status);
    return c.json({ resultado: r.resultado, pessoa: publica(r.pessoa) });
  });

  // Dados abertos e iguais para todos: a Vercel guarda por 5 minutos.
  r.get('/v1/cafes', async (c) => {
    const { ativo, ...colunas } = { ativo: cafe.ativo, id: cafe.id, nome: cafe.nome, bairro: cafe.bairro,
      endereco: cafe.endereco, latitude: cafe.latitude, longitude: cafe.longitude };
    const cafes = await banco().select(colunas).from(cafe).where(eq(ativo, true)).orderBy(asc(cafe.id));
    c.header('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=86400');
    return c.json({ cafes });
  });

  // Tela 48. Repetir o mesmo aviso, ainda sem resposta, não cria outro.
  r.post('/v1/cafes/:id/problemas', logado, async (c) => {
    const corpo: unknown = await c.req.json().catch(() => null);
    const motivo = (corpo as { motivo?: unknown } | null)?.motivo;
    if (typeof motivo !== 'string' || !MOTIVOS.includes(motivo)) return c.json({ erro: 'motivo_invalido' }, 400);
    const aviso = { cafeId: c.req.param('id'), pessoaId: c.get('eu').id, motivo: motivo as (typeof problemaCafe.$inferInsert)['motivo'] };
    const [existe] = await banco().select({ id: cafe.id }).from(cafe).where(and(eq(cafe.id, aviso.cafeId), eq(cafe.ativo, true)));
    if (!existe) return c.json({ erro: 'cafe_nao_encontrado' }, 404);
    const [repetido] = await banco().select({ id: problemaCafe.id }).from(problemaCafe).where(and(
      eq(problemaCafe.cafeId, aviso.cafeId), eq(problemaCafe.pessoaId, aviso.pessoaId),
      eq(problemaCafe.motivo, aviso.motivo), isNull(problemaCafe.resolvidoEm)));
    if (!repetido) await banco().insert(problemaCafe).values(aviso);
    return c.body(null, 204);
  });

  return r;
}
