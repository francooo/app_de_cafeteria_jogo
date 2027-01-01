import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { criarTextos, lerResponsavel } from '../src/textos.js';

test('sem responsável os textos não são publicados', async () => {
  const app = criarTextos(() => null);
  for (const c of ['/termos', '/privacidade']) expect((await app.request(c)).status).toBe(503);
  expect(lerResponsavel({})).toBeNull();
  expect(lerResponsavel({ RESPONSAVEL_NOME: 'X', RESPONSAVEL_EMAIL: 'sem arroba' })).toBeNull();
});

test('com responsável, mostram nome e contato, sem deixar passar HTML', async () => {
  const app = criarTextos(() => lerResponsavel({ RESPONSAVEL_NOME: ' A <b>& Cia ', RESPONSAVEL_EMAIL: 'oi@exemplo.com' }));
  for (const c of ['/termos', '/privacidade']) {
    const r = await app.request(c);
    expect(r.status).toBe(200);
    expect(r.headers.get('content-type')).toContain('text/html');
    const t = await r.text();
    expect(t).toContain('A &lt;b&gt;&amp; Cia');
    expect(t).toContain('mailto:oi@exemplo.com');
    expect(t).toContain('16 anos ou mais');
  }
});

test('a tela de entrar pede a mesma idade dos termos', () => {
  expect(readFileSync(new URL('../../mobile/app/entrar.tsx', import.meta.url), 'utf8')).toContain('16 anos ou mais');
});
