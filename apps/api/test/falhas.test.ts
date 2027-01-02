import { beforeEach, expect, test, vi } from 'vitest';
import { falha, falhasRecentes } from '../src/db/schema.js';
import { NOVAS_POR_DIA, criarRotasDeFalhas, registrarFalhaDaApi } from '../src/falhas.js';
import { abrirBancoDeTeste } from './banco-de-teste.js';

const db = await abrirBancoDeTeste();
let agora: Date;
const app = criarRotasDeFalhas(() => db, () => agora);
const enviar = (falhas: unknown) => app.request('/v1/falhas', { method: 'POST', body: JSON.stringify({ falhas }) });
const erro = (mais: object = {}) => ({ versao: '1.1.0', sistema: 'android 15', tela: '(abas)/mapa', mensagem: 'quebrou', pilha: 'Error\n at a', ...mais });
beforeEach(async () => { await db.delete(falha); agora = new Date('2027-01-13T15:00:00Z'); });

test('iguais somam na mesma linha; outra versão é outra linha', async () => {
  expect((await enviar([erro(), erro()])).status).toBe(204);
  await enviar([erro({ tela: '(abas)/cafes' }), erro({ versao: '1.2.0' })]);
  const linhas = await db.select().from(falha);
  expect(linhas.map((l) => [l.versao, l.vezes]).sort()).toEqual([['1.1.0', 3], ['1.2.0', 1]]);
});

test('não grava e-mail nem posição, e a origem não pode ser forjada', async () => {
  await enviar([erro({ origem: 'api', mensagem: 'bia@exemplo.com em -30.0346', pilha: 'bia@exemplo.com' })]);
  const [l] = await db.select().from(falha);
  expect(l).toMatchObject({ origem: 'app', mensagem: '[e-mail] em [número]', pilha: '[e-mail]' });
});

test.each([null, 'x', [], [1], [null], Array(21).fill(erro())])('recusa envio inválido (%#)', async (f) => {
  expect((await enviar(f)).status).toBe(400);
  expect(await db.select().from(falha)).toHaveLength(0);
});

test('teto diário: erro novo para de entrar, conhecido continua somando', async () => {
  for (let i = 0; i < NOVAS_POR_DIA + 20; i += 20) await enviar(Array.from({ length: 20 }, (_, j) => erro({ mensagem: `m${i + j}` })));
  expect(await db.select().from(falha)).toHaveLength(NOVAS_POR_DIA);
  await enviar([erro({ mensagem: 'm0' })]);
  expect((await db.select().from(falha)).find((l) => l.mensagem === 'm0')!.vezes).toBe(2);
});

test('apaga depois de 90 dias sem repetir', async () => {
  await enviar([erro()]);
  agora = new Date('2027-04-14T15:00:00Z');
  await enviar([erro({ mensagem: 'outra' })]);
  expect((await db.select().from(falha)).map((l) => l.mensagem)).toEqual(['outra']);
});

test('falha da API é registrada, sem o café; banco fora do ar não derruba a resposta', async () => {
  await registrarFalhaDaApi(() => db, new Error('boom'), 'POST', '/v1/cafes/abc/problemas');
  expect((await db.select().from(falha))[0]).toMatchObject({ origem: 'api', tela: 'POST /v1/cafes/:id/problemas', mensagem: 'boom' });
  await expect(registrarFalhaDaApi(() => { throw new Error('sem banco'); }, 'texto', 'GET', '/')).resolves.toBeUndefined();
  vi.useFakeTimers();
  const preso = registrarFalhaDaApi(() => ({ delete: () => ({ where: () => new Promise(() => {}) }) }) as never, 'x', 'GET', '/');
  await vi.advanceTimersByTimeAsync(2001);
  await expect(preso).resolves.toBeUndefined();
  vi.useRealTimers();
});

test('a consulta do painel mostra as recentes, a mais nova em cima', async () => {
  agora = new Date(Date.now() - 86_400_000);
  await enviar([erro({ mensagem: 'ontem' })]);
  agora = new Date();
  await enviar([erro({ mensagem: 'hoje' })]);
  const linhas = await db.select().from(falhasRecentes);
  expect(linhas.map((l) => l.mensagem)).toEqual(['hoje', 'ontem']);
  expect(linhas[0]!.ultimaVez).toMatch(/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/);
});
