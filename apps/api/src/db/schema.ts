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
