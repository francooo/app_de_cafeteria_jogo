import { expect, test } from 'vitest';
import { limparTexto, montarFalha } from '../src/index.ts';

test('remove e-mail, códigos, posição, consulta e valores do banco', () => {
  expect(limparTexto('falhou para bia.silva+1@exemplo.com.br agora')).toBe('falhou para [e-mail] agora');
  expect(limparTexto('Key (email)=(bia@exemplo.com) already exists')).toBe('Key (email)=([e-mail]) already exists');
  expect(limparTexto('Bearer Ab3_xYz9Ab3_xYz9Ab3_xYz9Ab3_xYz9Ab3_xYz9Ab3')).toBe('Bearer [código]');
  expect(limparTexto('token eyJhbGciOi.eyJzdWIi.abc fim')).toBe('token [código] fim');
  expect(limparTexto('em -30.0346,-51.2177')).toBe('em [número],[número]');
  expect(limparTexto('GET https://x.app/v1/a?nome=Bia falhou')).toBe('GET https://x.app/v1/a falhou');
  expect(limparTexto('Failed query: insert into pessoa\nparams: Bia,Bom Fim\n    at run (a.js:1:2)'))
    .toBe('Failed query: insert into pessoa\nparams: [removidos]\n    at run (a.js:1:2)');
});

test('mantém o que ajuda a achar o erro', () => {
  const pilha = "TypeError: undefined is not a function\n    at CartaoMissao (address at index.android.bundle:1:234567)";
  expect(limparTexto(pilha)).toBe(pilha);
});

test('corta textos longos e aceita qualquer coisa', () => {
  const f = montarFalha('app', { mensagem: 'x '.repeat(9000), pilha: 'y '.repeat(9000), tela: 7, versao: null });
  expect(f).toMatchObject({ origem: 'app', tela: '', versao: '', sistema: '' });
  expect([f.mensagem.length, f.pilha.length]).toEqual([500, 4000]);
  expect(montarFalha('app', {}).mensagem).toBe('sem mensagem');
});
