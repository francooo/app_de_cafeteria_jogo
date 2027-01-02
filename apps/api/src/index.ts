// Entrada usada pela Vercel. Ela exige que este arquivo importe o hono e escolhe a entrada
// pelo nome: não crie src/app.ts, src/server.ts nem src/main.ts.
import { Hono } from 'hono';
import { obterBanco } from './db/conexao.js';
import { criarRotasDeFalhas, registrarFalhaDaApi } from './falhas.js';
import { verificarGoogle } from './google.js';
import { criarRotas } from './rotas.js';
import { criarTextos } from './textos.js';

const app = new Hono();

app.get('/v1/saude', (c) => c.json({ ok: true, servico: 'bah-cafe-api' }));
app.route('/', criarRotas(obterBanco, verificarGoogle));
app.route('/', criarRotasDeFalhas(obterBanco));
app.route('/', criarTextos());

app.notFound((c) => c.json({ erro: 'nao_encontrado' }, 404));

app.onError(async (erro, c) => {
  console.error(erro);
  await registrarFalhaDaApi(obterBanco, erro, c.req.method, c.req.path);
  return c.json({ erro: 'interno' }, 500);
});

export default app;
