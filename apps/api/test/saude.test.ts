import { expect, test } from 'vitest';
import { app } from '../src/servidor.js';

test('saúde responde ok', async () => {
  const r = await app.request('/v1/saude');
  expect(r.status).toBe(200);
  expect(await r.json()).toMatchObject({ ok: true });
});

test('rota desconhecida devolve 404 em JSON', async () => {
  const r = await app.request('/v1/nada');
  expect(r.status).toBe(404);
  expect(await r.json()).toEqual({ erro: 'nao_encontrado' });
});
