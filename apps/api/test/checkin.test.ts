import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { beforeAll, beforeEach, expect, test } from 'vitest';
import * as schema from '../src/db/schema.js';
import { criarRotas } from '../src/rotas.js';
import { abrirBancoDeTeste } from './banco-de-teste.js';

const { pessoa, cafe, checkin, missaoPaga, emblemaGanho, pontosSemana, problemaCafe, sessao } = schema;
const db = await abrirBancoDeTeste();
let agora: Date;
const app = criarRotas(() => db, async (sub) => ({ sub, email: `${sub}@exemplo.com` }), () => agora);

const BASE = { latitude: -30.03, longitude: -51.21 };
/** Anda para o norte: 1 metro = 1 / 111.194,9 grau. */
const aMetros = (m: number) => ({ latitude: BASE.latitude + m / 111_194.9, longitude: BASE.longitude });
const entrar = async (quem = 'bia') => (await (await app.request('/v1/auth/google', {
  method: 'POST', body: JSON.stringify({ idToken: quem }),
})).json()).token as string;
const pedir = (token: string, mudancas: object = {}) => app.request('/v1/checkins', {
  method: 'POST', headers: { Authorization: `Bearer ${token}` },
  body: JSON.stringify({ cafeId: 'a', chave: randomUUID(), ...BASE, precisao: 12, haSegundos: 0, ...mudancas }),
});
const progresso = async (token: string) =>
  (await app.request('/v1/eu/progresso', { headers: { Authorization: `Bearer ${token}` } })).json();

beforeAll(async () => {
  await db.insert(cafe).values([
    { id: 'a', nome: 'A', bairro: 'Bom Fim', ...BASE },
    { id: 'b', nome: 'B', bairro: 'Bom Fim', ...aMetros(400) },
    { id: 'c', nome: 'C', bairro: 'Teresópolis', ...aMetros(6000) },
    { id: 'fechado', nome: 'F', bairro: 'Bom Fim', ...BASE, ativo: false },
  ]);
});
beforeEach(async () => {
  await db.delete(pessoa);
  await db.delete(pontosSemana);
  agora = new Date('2027-01-13T15:00:00Z'); // quarta, 12h em Porto Alegre
});

test('primeira visita: paga, grava tudo e aparece no progresso', async () => {
  const t = await entrar();
  const r = await pedir(t);
  expect(r.status).toBe(200);
  const { resultado, pessoa: eu } = await r.json();
  // 25 da visita, 40 do Explorador e 50 do emblema Primeiro gole; sem líder antes da visita.
  expect(resultado.ganhos.map((g: { tipo: string }) => g.tipo)).toEqual(['visita', 'pontos_bairro', 'missao', 'emblema']);
  expect(resultado).toMatchObject({ xpGanho: 115, xpTotal: 115, nivelAntes: 1, nivelDepois: 2 });
  expect(eu.xp).toBe(115);
  const p = await progresso(t);
  expect(p).toEqual({
    visitas: [{ cafeId: 'a', bairro: 'Bom Fim', ...BASE, dia: '2027-01-13', hora: 12 }],
    missoesPagas: ['novo:2027-01-13'], emblemas: ['gole'], ganhosEm: { gole: expect.any(Number) }, lider: 'Bom Fim',
  });
});

test('o caso da tela 10: 198 XP, com bônus do líder e três missões', async () => {
  const t = await entrar();
  await pedir(await entrar('leo')); // deixa o Bom Fim na frente
  agora = new Date('2027-01-12T15:00:00Z');
  await pedir(t);
  await db.update(pessoa).set({ xp: 720 }).where(eq(pessoa.email, 'bia@exemplo.com'));
  agora = new Date('2027-01-13T12:00:00Z'); // 9h
  const { resultado } = await (await pedir(t, { cafeId: 'b', ...aMetros(400) })).json();
  expect(resultado).toMatchObject({ xpGanho: 198, xpTotal: 918, nivelAntes: 4, nivelDepois: 4 });
});

test('20 envios ao mesmo tempo viram uma visita e um pagamento', async () => {
  const t = await entrar(), chave = randomUUID();
  const rs = await Promise.all([
    ...Array.from({ length: 10 }, () => pedir(t, { chave })), ...Array.from({ length: 10 }, () => pedir(t)),
  ]);
  expect(rs.filter((r) => ![200, 409].includes(r.status))).toEqual([]);
  expect(await db.select().from(checkin)).toHaveLength(1);
  expect(await db.select().from(missaoPaga)).toHaveLength(1);
  expect(await db.select().from(emblemaGanho)).toHaveLength(1);
  expect((await db.select().from(pontosSemana))[0]!.pontos).toBe(25);
  expect((await db.select().from(pessoa))[0]!.xp).toBe(115);
});

test('várias pessoas ao mesmo tempo no mesmo bairro: nenhum ponto se perde', async () => {
  const tokens = await Promise.all(Array.from({ length: 12 }, (_, i) => entrar(`p${i}`)));
  const rs = await Promise.all(tokens.flatMap((t) => [pedir(t), pedir(t, { cafeId: 'b', ...aMetros(400) })]));
  expect(rs.map((r) => r.status)).toEqual(Array(24).fill(200));
  expect((await db.select().from(pontosSemana))[0]!.pontos).toBe(24 * 25);
});

test('reenviar o mesmo pedido devolve o mesmo resultado, mesmo dias depois', async () => {
  const t = await entrar(), chave = randomUUID();
  const a = await (await pedir(t, { chave })).json();
  agora = new Date('2027-01-15T15:00:00Z');
  const b = await pedir(t, { chave });
  expect(b.status).toBe(200);
  expect((await b.json()).resultado).toEqual(a.resultado);
});

test.each([[99, 200], [101, 422]])('a %s m do café responde %s', async (m, status) => {
  const r = await pedir(await entrar(), aMetros(m));
  expect(r.status).toBe(status);
  if (status === 422) expect(await r.json()).toEqual({ erro: 'longe', metros: 101 });
});

test.each<[string, object, number, string]>([
  ['GPS impreciso', { precisao: 101 }, 422, 'posicao_imprecisa'],
  ['visita de mais de um dia', { haSegundos: 86_401 }, 422, 'visita_vencida'],
  ['café desativado', { cafeId: 'fechado' }, 404, 'cafe_nao_encontrado'],
  ['visita no futuro', { haSegundos: -5 }, 400, 'dados_invalidos'],
  ['sem posição', { latitude: null }, 400, 'dados_invalidos'],
  ['chave inválida', { chave: 'abc' }, 400, 'dados_invalidos'],
])('recusa %s sem gravar', async (_, mudancas, status, erro) => {
  const r = await pedir(await entrar(), mudancas);
  expect([r.status, (await r.json()).erro]).toEqual([status, erro]);
  expect(await db.select().from(checkin)).toHaveLength(0);
});

test('visita sem internet vale pelo dia em que aconteceu', async () => {
  const t = await entrar();
  agora = new Date('2027-01-18T03:30:00Z'); // segunda, 0h30
  expect((await pedir(t, { haSegundos: 3600 })).status).toBe(200); // domingo, 23h30
  const p = await progresso(t);
  expect(p.visitas[0]).toMatchObject({ dia: '2027-01-17', hora: 23 });
  expect((await db.select().from(pontosSemana))[0]!.semana).toBe('2027-01-11');
  expect(p.lider).toBeNull(); // semana nova, sem pontos
  expect((await pedir(t)).status).toBe(200); // segunda é outro dia
});

test('mesmo café no mesmo dia é recusado, inclusive depois de apagar o progresso', async () => {
  const t = await entrar();
  await pedir(t);
  expect((await pedir(t)).status).toBe(409);
  await db.update(checkin).set({ apagadoEm: agora });
  expect((await pedir(t)).status).toBe(409);
  expect((await progresso(t)).visitas).toEqual([]);
});

test('sem login não registra nem mostra progresso', async () => {
  expect((await pedir('x'.repeat(43))).status).toBe(401);
  expect((await app.request('/v1/eu/progresso')).status).toBe(401);
});

const chamar = (token: string, method: string, caminho: string, corpo?: object) =>
  app.request(caminho, { method, headers: { Authorization: `Bearer ${token}` }, body: corpo && JSON.stringify(corpo) });

test('batalha: placar em ordem, com desempate, e a semana passada à parte', async () => {
  await db.insert(pontosSemana).values([
    { semana: '2027-01-11', bairro: 'Rio Branco', pontos: 50, atingidoEm: new Date('2027-01-12T10:00:00Z') },
    { semana: '2027-01-11', bairro: 'Cidade Baixa', pontos: 50, atingidoEm: new Date('2027-01-11T10:00:00Z') },
    { semana: '2027-01-11', bairro: 'Teresópolis', pontos: 900 },
    { semana: '2027-01-04', bairro: 'Auxiliadora', pontos: 75 },
  ]);
  const b = await (await chamar(await entrar(), 'GET', '/v1/batalha')).json();
  expect(b.semana).toBe('2027-01-11');
  expect(b.placar).toHaveLength(8); // só os bairros da disputa
  expect(b.placar.slice(0, 2)).toEqual([{ bairro: 'Cidade Baixa', pontos: 50 }, { bairro: 'Rio Branco', pontos: 50 }]);
  expect(b.anterior.semana).toBe('2027-01-04');
  expect(b.anterior.placar[0]).toEqual({ bairro: 'Auxiliadora', pontos: 75 });
});

test('avatar e avisos mudam; valor inválido é recusado', async () => {
  const t = await entrar();
  const r = await chamar(t, 'PATCH', '/v1/eu', { avatar: 'juca', avisaBatalha: false });
  expect((await r.json()).pessoa).toMatchObject({ avatar: 'juca', avisaBatalha: false, avisaMissoes: true });
  for (const corpo of [{ avatar: 'teo' }, { avatar: 1 }, { avisaMissoes: 'sim' }, { xp: 999 }]) {
    expect((await chamar(t, 'PATCH', '/v1/eu', corpo)).status).toBe(400);
  }
});

test('apagar progresso zera a pessoa, mantém a trava do dia e os pontos do bairro', async () => {
  const t = await entrar(), leo = await entrar('leo');
  await pedir(t);
  await pedir(leo);
  const r = await chamar(t, 'DELETE', '/v1/eu/progresso');
  expect((await r.json()).pessoa).toMatchObject({ xp: 0, cadastroCompleto: false });
  expect(await progresso(t)).toMatchObject({ visitas: [], missoesPagas: [], emblemas: [], ganhosEm: {}, lider: 'Bom Fim' });
  expect((await pedir(t)).status).toBe(409);
  expect((await db.select().from(pontosSemana))[0]!.pontos).toBe(50);
  expect((await progresso(leo)).visitas).toHaveLength(1); // ninguém mais é afetado
  // Recomeçar vale de novo como primeira visita.
  const { resultado } = await (await pedir(t, { cafeId: 'b', ...aMetros(400) })).json();
  expect(resultado.xpTotal).toBe(resultado.xpGanho);
  expect(resultado.ganhos.map((g: { tipo: string }) => g.tipo)).toContain('emblema');
});

test('excluir conta não deixa dado da pessoa, e só dela', async () => {
  const t = await entrar(), leo = await entrar('leo');
  await pedir(t);
  await pedir(leo);
  await chamar(t, 'POST', '/v1/cafes/a/problemas', { motivo: 'fechou' });
  expect((await chamar(t, 'DELETE', '/v1/eu')).status).toBe(204);
  expect((await chamar(t, 'GET', '/v1/eu')).status).toBe(401);
  expect((await db.select().from(pessoa)).map((p) => p.email)).toEqual(['leo@exemplo.com']);
  for (const tabela of [sessao, checkin, missaoPaga, emblemaGanho]) expect(await db.select().from(tabela)).toHaveLength(1);
  expect((await db.select().from(problemaCafe)).map((p) => p.pessoaId)).toEqual([null]);
});

test('rotas novas exigem login', async () => {
  for (const [m, c] of [['GET', '/v1/batalha'], ['DELETE', '/v1/eu'], ['DELETE', '/v1/eu/progresso']] as const) {
    expect((await app.request(c, { method: m })).status).toBe(401);
  }
});
