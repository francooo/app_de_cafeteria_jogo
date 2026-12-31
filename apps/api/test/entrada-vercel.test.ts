import { readdirSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import entrada from '../src/index.js';

// Com src/app.ts no projeto, a Vercel o usava como entrada e a API caía ao iniciar.
test('index.ts é a única entrada possível para a Vercel', () => {
  const raiz = new URL('../', import.meta.url);
  const nomes = [...readdirSync(raiz), ...readdirSync(new URL('src/', raiz))];
  expect(nomes.filter((n) => /^(app|index|server|main)\.[cm]?[jt]s$/.test(n))).toEqual(['index.ts']);
  expect(readFileSync(new URL('src/index.ts', raiz), 'utf8')).toContain("from 'hono'");
});

test('a entrada exporta o servidor e responde', async () => {
  const r = await entrada.fetch(new Request('http://local/v1/saude'));
  expect(r.status).toBe(200);
});
