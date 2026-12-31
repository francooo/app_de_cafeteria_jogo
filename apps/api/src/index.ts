// Entrada usada pela Vercel. Ela exige que este arquivo importe o hono e escolhe a entrada
// pelo nome: não crie src/app.ts, src/server.ts nem src/main.ts.
import { Hono } from 'hono';

const app = new Hono();

app.get('/v1/saude', (c) => c.json({ ok: true, servico: 'bah-cafe-api' }));

app.notFound((c) => c.json({ erro: 'nao_encontrado' }, 404));

app.onError((erro, c) => {
  console.error(erro);
  return c.json({ erro: 'interno' }, 500);
});

export default app;
