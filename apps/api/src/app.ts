import { Hono } from 'hono';

export const app = new Hono();

app.get('/v1/saude', (c) => c.json({ ok: true, servico: 'bah-cafe-api' }));

app.notFound((c) => c.json({ erro: 'nao_encontrado' }, 404));

app.onError((erro, c) => {
  console.error(erro);
  return c.json({ erro: 'interno' }, 500);
});
