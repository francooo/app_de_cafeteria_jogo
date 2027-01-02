import { randomUUID } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { beforeAll, beforeEach, expect, test } from 'vitest';
import { bloqueio, cafe, comentario, denuncia, pessoa, publicacao, reacao } from '../src/db/schema.js';
import { abrirBancoDeTeste } from './banco-de-teste.js';

const db = await abrirBancoDeTeste();
let bia: string, leo: string, pub: string, com: string;
const publicar = async (pessoaId: string, mais: object = {}) =>
  (await db.insert(publicacao).values({ pessoaId, chaveIdempotencia: randomUUID(), texto: 'Oi!', ...mais }).returning())[0]!.id;
const comentar = async (pessoaId: string, mais: object = {}) =>
  (await db.insert(comentario).values({ publicacaoId: pub, pessoaId, chaveIdempotencia: randomUUID(), texto: 'Bah!', ...mais }).returning())[0]!.id;
const denunciar = (mais: object, motivo = 'ofensa') =>
  db.insert(denuncia).values({ pessoaId: leo, motivo: motivo as 'ofensa', ...mais });
/** Recusado por aquela regra, e não por outro erro qualquer. */
const recusa = async (feito: PromiseLike<unknown>, regra: string) =>
  expect(await Promise.resolve(feito).then(() => 'aceitou', (e) => e.cause?.constraint ?? String(e))).toBe(regra);

beforeAll(() => db.insert(cafe).values({ id: 'a', nome: 'A', bairro: 'Bom Fim', latitude: -30, longitude: -51 }));
beforeEach(async () => {
  await db.delete(pessoa);
  [bia, leo] = (await db.insert(pessoa).values([{ email: 'bia@exemplo.com' }, { email: 'leo@exemplo.com' }]).returning()).map((p) => p.id) as [string, string];
  pub = await publicar(bia, { cafeId: 'a', ilustracao: 'padoca' });
  com = await comentar(leo);
});

test('texto: 180 na publicação, 140 no comentário, e nunca vazio', async () => {
  await publicar(bia, { texto: 'é'.repeat(180) });
  await comentar(leo, { texto: 'é'.repeat(140) });
  await recusa(publicar(bia, { texto: 'a'.repeat(181) }), 'publicacao_texto');
  await recusa(publicar(bia, { texto: '   ' }), 'publicacao_texto');
  await recusa(comentar(leo, { texto: 'a'.repeat(141) }), 'comentario_texto');
  await recusa(comentar(leo, { texto: '' }), 'comentario_texto');
});

test('reenvio com a mesma chave não repete; outra pessoa pode ter a mesma chave', async () => {
  const chaveIdempotencia = randomUUID();
  await publicar(bia, { chaveIdempotencia });
  await recusa(publicar(bia, { chaveIdempotencia }), 'publicacao_idempotencia');
  await publicar(leo, { chaveIdempotencia });
  await comentar(leo, { chaveIdempotencia });
  await recusa(comentar(leo, { chaveIdempotencia }), 'comentario_idempotencia');
});

test('uma reação por pessoa', async () => {
  await db.insert(reacao).values({ publicacaoId: pub, pessoaId: leo });
  await recusa(db.insert(reacao).values({ publicacaoId: pub, pessoaId: leo }), 'reacao_publicacao_id_pessoa_id_pk');
});

test('denúncia: um alvo só, uma vez por pessoa, com motivo da lista', async () => {
  await denunciar({ publicacaoId: pub });
  await denunciar({ pessoaId: bia, comentarioId: com });
  await denunciar({ denunciadaId: bia });
  await recusa(denunciar({ publicacaoId: pub }, 'golpe'), 'denuncia_publicacao');
  await recusa(denunciar({ pessoaId: bia, comentarioId: com }), 'denuncia_comentario');
  await recusa(denunciar({ denunciadaId: bia }), 'denuncia_denunciada');
  await recusa(denunciar({}), 'denuncia_um_alvo');
  await recusa(denunciar({ publicacaoId: pub, denunciadaId: bia }), 'denuncia_um_alvo');
  await recusa(denunciar({ denunciadaId: leo }), 'denuncia_outra_pessoa');
  await recusa(denunciar({ comentarioId: com }, 'inventado'), 'denuncia_motivo');
});

test('bloqueio: não repete e ninguém bloqueia a si', async () => {
  await db.insert(bloqueio).values({ pessoaId: bia, bloqueadaId: leo });
  await db.insert(bloqueio).values({ pessoaId: leo, bloqueadaId: bia });
  await recusa(db.insert(bloqueio).values({ pessoaId: bia, bloqueadaId: leo }), 'bloqueio_pessoa_id_bloqueada_id_pk');
  await recusa(db.insert(bloqueio).values({ pessoaId: bia, bloqueadaId: bia }), 'bloqueio_outra_pessoa');
});

test('excluir a conta leva tudo que é da pessoa e deixa o resto', async () => {
  const doLeo = await publicar(leo);
  await db.insert(reacao).values([{ publicacaoId: pub, pessoaId: leo }, { publicacaoId: doLeo, pessoaId: bia }]);
  await denunciar({ publicacaoId: pub });
  await denunciar({ pessoaId: bia, denunciadaId: leo });
  await db.insert(bloqueio).values([{ pessoaId: bia, bloqueadaId: leo }, { pessoaId: leo, bloqueadaId: bia }]);
  await db.delete(pessoa).where(eq(pessoa.id, bia));
  expect((await db.select().from(publicacao)).map((p) => p.id)).toEqual([doLeo]);
  for (const tabela of [comentario, reacao, denuncia, bloqueio]) expect(await db.select().from(tabela)).toHaveLength(0);
  expect(await db.select().from(cafe)).toHaveLength(1);
});
