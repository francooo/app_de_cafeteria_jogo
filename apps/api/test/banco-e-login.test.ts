import { fileURLToPath } from 'node:url';
import { BAIRROS_BATALHA } from '@bah/regras';
import { PGlite } from '@electric-sql/pglite';
import { eq } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { SignJWT, createLocalJWKSet, exportJWK, generateKeyPair } from 'jose';
import { beforeAll, beforeEach, describe, expect, test } from 'vitest';
import { carregarCafes } from '../src/db/cafes.js';
import type { Banco } from '../src/db/conexao.js';
import * as schema from '../src/db/schema.js';
import { GOOGLE_CLIENT_ID, criarVerificador } from '../src/google.js';
import { TIMES, criarRotas } from '../src/rotas.js';

const { pessoa, sessao, cafe, problemaCafe } = schema;
const db = drizzle(new PGlite(), { schema }) as unknown as Banco;
const chaves = await generateKeyPair('RS256');
const outras = await generateKeyPair('RS256');
const jwks = createLocalJWKSet({ keys: [{ ...(await exportJWK(chaves.publicKey)), kid: 'k', alg: 'RS256' }] });
const app = criarRotas(() => db, criarVerificador(jwks));

type Opcoes = { sub?: string; email?: string; verificado?: boolean; aud?: string; iss?: string; exp?: string; chave?: CryptoKey };
const idToken = (o: Opcoes = {}) =>
  new SignJWT({ email: o.email ?? 'Bia@Exemplo.com', email_verified: o.verificado ?? true })
    .setProtectedHeader({ alg: 'RS256', kid: 'k' }).setSubject(o.sub ?? 'g1').setIssuedAt()
    .setAudience(o.aud ?? GOOGLE_CLIENT_ID).setIssuer(o.iss ?? 'https://accounts.google.com')
    .setExpirationTime(o.exp ?? '1h').sign(o.chave ?? chaves.privateKey);
const entrar = async (o?: Opcoes) => app.request('/v1/auth/google', {
  method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken: await idToken(o) }),
});
const com = (token: string, method = 'GET') => ({ method, headers: { Authorization: `Bearer ${token}` } });

beforeAll(async () => {
  await migrate(db as never, { migrationsFolder: fileURLToPath(new URL('../migracoes', import.meta.url)) });
});
beforeEach(async () => { await db.delete(pessoa); });

describe('login com Google', () => {
  test('cria a conta, abre sessão e guarda só o hash do token', async () => {
    const r = await entrar();
    expect(r.status).toBe(200);
    const { token, pessoa: eu } = await r.json();
    expect(eu).toMatchObject({ email: 'bia@exemplo.com', nome: null, xp: 0, cadastroCompleto: false });
    expect(JSON.stringify(await db.select().from(sessao))).not.toContain(token);
    const meu = await app.request('/v1/eu', com(token));
    expect((await meu.json()).pessoa.id).toBe(eu.id);
  });
  test('entrar de novo usa a mesma conta, mesmo se o e-mail mudar', async () => {
    const a = await (await entrar()).json();
    const b = await (await entrar({ email: 'novo@exemplo.com' })).json();
    expect(b.pessoa.id).toBe(a.pessoa.id);
    expect(await db.select().from(pessoa)).toHaveLength(1);
  });
  test('liga à conta que já existe com o mesmo e-mail', async () => {
    const [antiga] = await db.insert(pessoa).values({ email: 'bia@exemplo.com', xp: 720 }).returning();
    expect((await (await entrar()).json()).pessoa).toMatchObject({ id: antiga!.id, xp: 720 });
  });
  test('outra conta Google não toma uma conta já ligada', async () => {
    await entrar();
    expect((await entrar({ sub: 'intruso' })).status).toBe(409);
  });
  test.each<[string, Opcoes]>([
    ['de outro aplicativo', { aud: 'outro.apps.googleusercontent.com' }],
    ['de outro emissor', { iss: 'https://falso.com' }],
    ['vencido', { exp: '-1m' }],
    ['com e-mail não verificado', { verificado: false }],
    ['com assinatura falsa', { chave: outras.privateKey }],
  ])('recusa token %s', async (_, o) => {
    expect((await entrar(o)).status).toBe(401);
    expect(await db.select().from(pessoa)).toHaveLength(0);
  });
  test.each(['', '{}', '{"idToken":1}', 'null'])('corpo inválido (%s) dá 400', async (body) => {
    expect((await app.request('/v1/auth/google', { method: 'POST', body })).status).toBe(400);
  });
  test('sem token, com token errado ou vencido não entra; sair encerra a sessão', async () => {
    expect((await app.request('/v1/eu')).status).toBe(401);
    expect((await app.request('/v1/eu', com('x'.repeat(43)))).status).toBe(401);
    const { token } = await (await entrar()).json();
    expect((await app.request('/v1/auth/sair', com(token, 'POST'))).status).toBe(204);
    expect((await app.request('/v1/eu', com(token))).status).toBe(401);
    const outra = await (await entrar()).json();
    await db.update(sessao).set({ expiraEm: new Date(0) });
    expect((await app.request('/v1/eu', com(outra.token))).status).toBe(401);
    await entrar();
    expect(await db.select().from(sessao)).toHaveLength(1); // a vencida foi apagada
  });
});

describe('nome e time', () => {
  const mudar = async (token: string, corpo: unknown) => app.request('/v1/eu', {
    ...com(token, 'PATCH'), body: JSON.stringify(corpo),
  });
  test('completa o cadastro e limpa espaços', async () => {
    const { token } = await (await entrar()).json();
    const r = await (await mudar(token, { nome: '  Ana   Bia ', time: 'Cidade Baixa', xp: 9999 })).json();
    expect(r.pessoa).toMatchObject({ nome: 'Ana Bia', time: 'Cidade Baixa', xp: 0, cadastroCompleto: true });
  });
  test('recusa valores inválidos sem gravar nada', async () => {
    const { token } = await (await entrar()).json();
    for (const c of [{ nome: 'A' }, { nome: ' '.repeat(5) }, { nome: 'a'.repeat(15) }, { nome: 'a\u0000b' }, { nome: 3 },
      { time: 'Azenha' }, { nome: 'Bia', time: 'Azenha' }, {}, null]) {
      expect((await mudar(token, c)).status).toBe(400);
    }
    expect((await db.select().from(pessoa))[0]).toMatchObject({ nome: null, time: null });
  });
  test('sem sessão não muda nada', async () => expect((await mudar('x'.repeat(43), { nome: 'Bia' })).status).toBe(401));
  test('times são os da batalha', () => expect(TIMES).toEqual([...BAIRROS_BATALHA]));
});

test('carga dos cafés: 623, sem duplicar, preservando os desativados', async () => {
  expect(await carregarCafes(db)).toBe(623);
  await db.update(cafe).set({ ativo: false }).where(eq(cafe.id, '05908195'));
  await carregarCafes(db);
  const todos = await db.select().from(cafe);
  expect(todos).toHaveLength(623);
  expect(todos.filter((c) => c.endereco === null)).toHaveLength(9);
  expect(new Set(todos.map((c) => c.bairro)).size).toBe(68);
  const { cafes } = await (await app.request('/v1/cafes')).json();
  expect(cafes).toHaveLength(622);
  expect(Object.keys(cafes[0]).sort()).toEqual(['bairro', 'endereco', 'id', 'latitude', 'longitude', 'nome']);
});

test('avisar problema num café: grava uma vez, exige login, café e motivo válidos', async () => {
  await carregarCafes(db);
  const [alvo] = await db.select().from(cafe).where(eq(cafe.ativo, true)).limit(1);
  const { token } = await (await entrar()).json();
  const avisar = (id: string, motivo: unknown, t = token) => app.request(`/v1/cafes/${id}/problemas`, {
    ...com(t, 'POST'), body: JSON.stringify({ motivo }),
  });
  expect((await avisar(alvo!.id, 'fechou')).status).toBe(204);
  expect((await avisar(alvo!.id, 'fechou')).status).toBe(204);
  expect((await avisar(alvo!.id, 'mudou')).status).toBe(204);
  expect((await avisar(alvo!.id, 'outro')).status).toBe(400);
  expect((await avisar('nao-existe', 'fechou')).status).toBe(404);
  expect((await avisar(alvo!.id, 'fechou', 'x'.repeat(43))).status).toBe(401);
  expect((await db.select().from(problemaCafe)).map((p) => p.motivo).sort()).toEqual(['fechou', 'mudou']);
  // Excluir a conta mantém o aviso, sem a pessoa.
  await db.delete(pessoa);
  expect((await db.select().from(problemaCafe)).map((p) => p.pessoaId)).toEqual([null, null]);
});
