import { sql } from 'drizzle-orm';
import {
  boolean, check, date, doublePrecision, index, integer, jsonb, pgTable, pgView, primaryKey, text, timestamp, unique, uuid,
} from 'drizzle-orm/pg-core';

const instante = (nome: string) => timestamp(nome, { withTimezone: true });
const criadoEm = () => instante('criado_em').notNull().defaultNow();

export const pessoa = pgTable('pessoa', {
  id: uuid('id').primaryKey().defaultRandom(),
  /** Sempre em minúsculas. */
  email: text('email').notNull().unique(),
  /** Identificador fixo da conta Google. O e-mail pode mudar; este, não. */
  googleSub: text('google_sub').unique(),
  /** Nulos até a pessoa passar pela tela 2. */
  nome: text('nome'),
  time: text('time'),
  avatar: text('avatar').notNull().default('perfil'),
  xp: integer('xp').notNull().default(0),
  avisaMissoes: boolean('avisa_missoes').notNull().default(true),
  avisaBatalha: boolean('avisa_batalha').notNull().default(true),
  criadoEm: criadoEm(),
}, (t) => [
  check('pessoa_nome_tamanho', sql`char_length(${t.nome}) between 2 and 14`),
  check('pessoa_xp_positivo', sql`${t.xp} >= 0`),
]);

const daPessoa = () => uuid('pessoa_id').notNull().references(() => pessoa.id, { onDelete: 'cascade' });

export const codigoLogin = pgTable('codigo_login', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull(),
  codigoHash: text('codigo_hash').notNull(),
  tentativas: integer('tentativas').notNull().default(0),
  expiraEm: instante('expira_em').notNull(),
  usadoEm: instante('usado_em'),
  criadoEm: criadoEm(),
}, (t) => [index('codigo_login_email').on(t.email, t.criadoEm)]);

export const sessao = pgTable('sessao', {
  /** SHA-256 do token. O token em si só existe no aparelho. */
  tokenHash: text('token_hash').primaryKey(),
  pessoaId: daPessoa(),
  expiraEm: instante('expira_em').notNull(),
  criadoEm: criadoEm(),
}, (t) => [index('sessao_pessoa').on(t.pessoaId)]);

export const cafe = pgTable('cafe', {
  id: text('id').primaryKey(),
  nome: text('nome').notNull(),
  bairro: text('bairro').notNull(),
  endereco: text('endereco'),
  latitude: doublePrecision('latitude').notNull(),
  longitude: doublePrecision('longitude').notNull(),
  ativo: boolean('ativo').notNull().default(true),
}, (t) => [index('cafe_bairro').on(t.bairro)]);

export const cafeQr = pgTable('cafe_qr', {
  tokenHash: text('token_hash').primaryKey(),
  cafeId: text('cafe_id').notNull().references(() => cafe.id),
  revogadoEm: instante('revogado_em'),
  criadoEm: criadoEm(),
}, (t) => [index('cafe_qr_cafe').on(t.cafeId)]);

export const checkin = pgTable('checkin', {
  id: uuid('id').primaryKey().defaultRandom(),
  pessoaId: daPessoa(),
  cafeId: text('cafe_id').notNull().references(() => cafe.id),
  chaveIdempotencia: uuid('chave_idempotencia').notNull(),
  visitadoEm: instante('visitado_em').notNull(),
  recebidoEm: instante('recebido_em').notNull().defaultNow(),
  /** Dia e hora em America/Sao_Paulo. */
  diaLocal: date('dia_local', { mode: 'string' }).notNull(),
  horaLocal: integer('hora_local').notNull(),
  metodo: text('metodo', { enum: ['gps', 'qr'] }).notNull(),
  precisaoMetros: doublePrecision('precisao_metros'),
  xp: integer('xp').notNull(),
  pontos: integer('pontos').notNull(),
  /** Resposta original, devolvida igual se o app reenviar a visita. */
  resultado: jsonb('resultado').notNull(),
  /** Preenchido por "Apagar progresso". A linha fica para manter a trava de um check-in por dia. */
  apagadoEm: instante('apagado_em'),
}, (t) => [
  unique('checkin_um_por_dia').on(t.pessoaId, t.cafeId, t.diaLocal),
  unique('checkin_idempotencia').on(t.pessoaId, t.chaveIdempotencia),
  check('checkin_metodo', sql`${t.metodo} in ('gps', 'qr')`),
]);

export const missaoPaga = pgTable('missao_paga', {
  pessoaId: daPessoa(),
  missao: text('missao').notNull(),
  /** O dia, ou a segunda-feira da semana. */
  periodo: date('periodo', { mode: 'string' }).notNull(),
  criadoEm: criadoEm(),
}, (t) => [primaryKey({ columns: [t.pessoaId, t.missao, t.periodo] })]);

export const emblemaGanho = pgTable('emblema_ganho', {
  pessoaId: daPessoa(),
  emblema: text('emblema').notNull(),
  criadoEm: criadoEm(),
}, (t) => [primaryKey({ columns: [t.pessoaId, t.emblema] })]);

export const pontosSemana = pgTable('pontos_semana', {
  semana: date('semana', { mode: 'string' }).notNull(),
  bairro: text('bairro').notNull(),
  pontos: integer('pontos').notNull().default(0),
  /** Quando chegou ao total atual: desempata a liderança. */
  atingidoEm: instante('atingido_em').notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.semana, t.bairro] })]);

export const aviso = pgTable('aviso', {
  id: uuid('id').primaryKey().defaultRandom(),
  pessoaId: daPessoa(),
  tipo: text('tipo').notNull(),
  dados: jsonb('dados').notNull().default({}),
  lidoEm: instante('lido_em'),
  criadoEm: criadoEm(),
}, (t) => [index('aviso_pessoa').on(t.pessoaId, t.criadoEm)]);

export const problemaCafe = pgTable('problema_cafe', {
  id: uuid('id').primaryKey().defaultRandom(),
  cafeId: text('cafe_id').notNull().references(() => cafe.id),
  /** Fica nulo se a pessoa excluir a conta: o aviso sobre o café continua útil. */
  pessoaId: uuid('pessoa_id').references(() => pessoa.id, { onDelete: 'set null' }),
  motivo: text('motivo', { enum: ['fechou', 'mudou', 'dados_errados', 'nao_e_cafe'] }).notNull(),
  resolvidoEm: instante('resolvido_em'),
  criadoEm: criadoEm(),
});

/** Comunidade. Apagar a conta leva junto publicações, comentários, reações, denúncias e bloqueios. */
export const publicacao = pgTable('publicacao', {
  id: uuid('id').primaryKey().defaultRandom(),
  pessoaId: daPessoa(),
  /** Sorteada pelo app: reenviar não publica de novo. */
  chaveIdempotencia: uuid('chave_idempotencia').notNull(),
  texto: text('texto').notNull(),
  cafeId: text('cafe_id').references(() => cafe.id),
  /** Nome de uma das ilustrações do app. A API confere a lista. */
  ilustracao: text('ilustracao'),
  /** Preenchido quando as denúncias chegam ao limite. Continua visível para quem publicou. */
  escondidaEm: instante('escondida_em'),
  criadoEm: criadoEm(),
}, (t) => [
  unique('publicacao_idempotencia').on(t.pessoaId, t.chaveIdempotencia),
  index('publicacao_feed').on(t.criadoEm, t.id),
  index('publicacao_cafe').on(t.cafeId, t.criadoEm),
  check('publicacao_texto', sql`char_length(${t.texto}) <= 180 and btrim(${t.texto}) <> ''`),
]);

const daPublicacao = () => uuid('publicacao_id').notNull().references(() => publicacao.id, { onDelete: 'cascade' });

export const comentario = pgTable('comentario', {
  id: uuid('id').primaryKey().defaultRandom(),
  publicacaoId: daPublicacao(),
  pessoaId: daPessoa(),
  chaveIdempotencia: uuid('chave_idempotencia').notNull(),
  texto: text('texto').notNull(),
  escondidoEm: instante('escondido_em'),
  criadoEm: criadoEm(),
}, (t) => [
  unique('comentario_idempotencia').on(t.pessoaId, t.chaveIdempotencia),
  index('comentario_publicacao').on(t.publicacaoId, t.criadoEm),
  check('comentario_texto', sql`char_length(${t.texto}) <= 140 and btrim(${t.texto}) <> ''`),
]);

export const reacao = pgTable('reacao', {
  publicacaoId: daPublicacao(),
  pessoaId: daPessoa(),
  criadoEm: criadoEm(),
}, (t) => [primaryKey({ columns: [t.publicacaoId, t.pessoaId] }), index('reacao_pessoa').on(t.pessoaId)]);

/** Aponta para uma publicação, um comentário ou uma pessoa: só um dos três. */
export const denuncia = pgTable('denuncia', {
  id: uuid('id').primaryKey().defaultRandom(),
  /** Quem denunciou. Nunca aparece para ninguém no app. */
  pessoaId: daPessoa(),
  publicacaoId: uuid('publicacao_id').references(() => publicacao.id, { onDelete: 'cascade' }),
  comentarioId: uuid('comentario_id').references(() => comentario.id, { onDelete: 'cascade' }),
  denunciadaId: uuid('denunciada_id').references(() => pessoa.id, { onDelete: 'cascade' }),
  motivo: text('motivo', { enum: ['ofensa', 'golpe', 'falsa', 'outro'] }).notNull(),
  criadoEm: criadoEm(),
}, (t) => [
  // Cada pessoa conta uma vez por conteúdo.
  unique('denuncia_publicacao').on(t.publicacaoId, t.pessoaId),
  unique('denuncia_comentario').on(t.comentarioId, t.pessoaId),
  unique('denuncia_denunciada').on(t.denunciadaId, t.pessoaId),
  index('denuncia_pessoa').on(t.pessoaId),
  check('denuncia_um_alvo', sql`num_nonnulls(${t.publicacaoId}, ${t.comentarioId}, ${t.denunciadaId}) = 1`),
  check('denuncia_outra_pessoa', sql`${t.denunciadaId} <> ${t.pessoaId}`),
  check('denuncia_motivo', sql`${t.motivo} in ('ofensa', 'golpe', 'falsa', 'outro')`),
]);

/** Uma linha basta para as duas pessoas deixarem de se ver. */
export const bloqueio = pgTable('bloqueio', {
  /** Quem bloqueou, e só quem pode desfazer. */
  pessoaId: daPessoa(),
  bloqueadaId: uuid('bloqueada_id').notNull().references(() => pessoa.id, { onDelete: 'cascade' }),
  criadoEm: criadoEm(),
}, (t) => [
  primaryKey({ columns: [t.pessoaId, t.bloqueadaId] }),
  index('bloqueio_bloqueada').on(t.bloqueadaId),
  check('bloqueio_outra_pessoa', sql`${t.bloqueadaId} <> ${t.pessoaId}`),
]);

/** Erros do app e da API, sem quem é a pessoa. Apagados depois de 90 dias. */
export const falha = pgTable('falha', {
  /** Impressão do erro: iguais na mesma versão somam em `vezes`. */
  id: text('id').primaryKey(),
  origem: text('origem', { enum: ['app', 'api'] }).notNull(),
  versao: text('versao').notNull(),
  /** De onde veio a última vez. */
  sistema: text('sistema').notNull(),
  tela: text('tela').notNull(),
  mensagem: text('mensagem').notNull(),
  pilha: text('pilha').notNull(),
  vezes: integer('vezes').notNull().default(1),
  primeiraEm: instante('primeira_em').notNull(),
  ultimaEm: instante('ultima_em').notNull(),
}, (t) => [index('falha_ultima').on(t.ultimaEm)]);

/** Para abrir no painel do Neon: os últimos 30 dias, com o mais recente em cima. */
export const falhasRecentes = pgView('falhas_recentes', {
  ultimaVez: text('ultima_vez'), vezes: integer('vezes'), origem: text('origem'), versao: text('versao'),
  sistema: text('sistema'), tela: text('tela'), mensagem: text('mensagem'), pilha: text('pilha'),
}).as(sql`select to_char(ultima_em at time zone 'America/Sao_Paulo', 'DD/MM/YYYY HH24:MI') as ultima_vez, vezes, origem, versao, sistema, tela, mensagem, pilha
  from falha where ultima_em > now() - interval '30 days' order by ultima_em desc`);
