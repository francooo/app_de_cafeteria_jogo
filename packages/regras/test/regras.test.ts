import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import {
  BAIRROS_BATALHA, EMBLEMAS, MISSOES, chaveMissao, lider, metrosEntre, momentoLocal, nivelDe, placar,
  processarCheckin, progressoEmblema, progressoMissao, progressoNivel, semanaDe, xpDaVisita, xpMinimo,
  type Estado, type Visita,
} from '../src/index.ts';

const QUI = '2026-12-17'; // quinta-feira
const visita = (cafeId: string, extra: Partial<Visita> = {}): Visita =>
  ({ cafeId, bairro: 'Bom Fim', dia: QUI, hora: 15, latitude: -30.0322, longitude: -51.2148, ...extra });
const estado = (e: Partial<Estado> = {}): Estado =>
  ({ xp: 0, visitas: [], missoesPagas: new Set(), emblemas: new Set(), ...e });
const missao = (id: string) => MISSOES.find((m) => m.id === id)!;
const emblema = (id: string) => EMBLEMAS.find((e) => e.id === id)!;
const varias = (n: number, extra: Partial<Visita> = {}) => Array.from({ length: n }, (_, i) => visita(`c${i}`, extra));

test('as regras em código são as de design/dados/regras-do-jogo.json', () => {
  const j = JSON.parse(readFileSync(new URL('../../../design/dados/regras-do-jogo.json', import.meta.url), 'utf8'));
  const missoes = MISSOES.map(({ id, nome, periodo, descricao, alvo, xp }) => ({ id, nome, periodo, descricao, alvo, xp }));
  expect(missoes).toEqual(j.missoes.map(({ regra, ...m }: { regra: string }) => m));
  expect(EMBLEMAS.map(({ id, nome, alvo }) => ({ id, nome, alvo })))
    .toEqual(j.emblemas.map((e: { id: string; nome: string; alvo: number }) => ({ id: e.id, nome: e.nome, alvo: e.alvo })));
  expect([...BAIRROS_BATALHA]).toEqual(j.batalha.bairros);
  for (const [n, xp] of Object.entries(j.nivel.exemplos)) expect(xpMinimo(Number(n))).toBe(xp);
});

test('caso da tela 10: 198 XP, de 720 para 918', () => {
  const antes = estado({
    xp: 720, emblemas: new Set(['gole', 'bf', 'cedo']),
    visitas: [visita('ode', { dia: '2026-12-14' })],
  });
  const r = processarCheckin(antes, visita('cantante', { hora: 9 }), 'Bom Fim');
  if (!r.ok) throw new Error(r.motivo);
  expect(r.ganhos.map((g) => ('xp' in g ? g.xp : `${g.pontos} pontos`))).toEqual([25, 13, '25 pontos', 40, 40, 80]);
  expect(r).toMatchObject({ xpGanho: 198, xpTotal: 918, nivelAntes: 4, nivelDepois: 4 });
});

describe('nível', () => {
  test.each([[0, 1], [59, 1], [60, 2], [239, 2], [240, 3], [539, 3], [540, 4], [959, 4], [960, 5], [4860, 10]])(
    '%i XP é nível %i', (xp, n) => expect(nivelDe(xp)).toBe(n));
  test('todo limite exato sobe de nível', () => {
    for (let n = 2; n <= 300; n++) expect([nivelDe(xpMinimo(n) - 1), nivelDe(xpMinimo(n))]).toEqual([n - 1, n]);
  });
  test('barra usa o XP total', () => expect(progressoNivel(720)).toMatchObject({ proximo: 960, faltam: 240, fracao: 0.75 }));
});

describe('check-in', () => {
  test('XP com e sem bônus', () => {
    expect(xpDaVisita(true, true)).toEqual({ base: 25, bonus: 13 });
    expect(xpDaVisita(false, true)).toEqual({ base: 10, bonus: 5 });
    expect(xpDaVisita(true, false)).toEqual({ base: 25, bonus: 0 });
  });
  test('recusa o mesmo café no mesmo dia e aceita no outro', () => {
    const e = estado({ visitas: [visita('a')] });
    expect(processarCheckin(e, visita('a', { hora: 20 }), null)).toEqual({ ok: false, motivo: 'ja_fez_hoje' });
    expect(processarCheckin(e, visita('a', { dia: '2026-12-18' }), null).ok).toBe(true);
  });
  test('não paga de novo missão nem emblema', () => {
    const v = visita('b', { hora: 9 });
    const pagas = new Set(['cedo', 'novo', 'rota'].map((id) => chaveMissao(missao(id), QUI)));
    const r = processarCheckin(estado({ visitas: [visita('a')], missoesPagas: pagas, emblemas: new Set(['gole']) }), v, null);
    expect(r).toMatchObject({ ok: true, xpGanho: 25 });
  });
  test('missão semanal volta a pagar na semana seguinte', () => {
    const pagas = new Set([chaveMissao(missao('rota'), QUI)]);
    const antigas = [visita('a'), visita('b')];
    const e = estado({ visitas: [...antigas, visita('a', { dia: '2026-12-21' })], missoesPagas: pagas });
    const r = processarCheckin(e, visita('b', { dia: '2026-12-22' }), null);
    expect(r.ok && r.ganhos.some((g) => g.tipo === 'missao' && g.id === 'rota')).toBe(true);
  });
});

describe('missões', () => {
  const p = (id: string, v: Visita[], dia = QUI) => progressoMissao(missao(id), v, dia);
  test('Expresso matinal: antes das 10h, só hoje', () => {
    expect(p('cedo', [visita('a', { hora: 9 })])).toBe(1);
    expect(p('cedo', [visita('a', { hora: 10 })])).toBe(0);
    expect(p('cedo', [visita('a', { hora: 9, dia: '2026-12-16' })])).toBe(0);
  });
  test('Explorador: só a primeira visita ao café', () => {
    expect(p('novo', [visita('a')])).toBe(1);
    expect(p('novo', [visita('a', { dia: '2026-12-16' }), visita('a')])).toBe(0);
  });
  test('Rota do bairro: dois cafés diferentes a até 1 km', () => {
    expect(p('rota', [visita('a'), visita('b', { latitude: -30.0322 + 0.0089 })])).toBe(2); // ~990 m
    expect(p('rota', [visita('a'), visita('b', { latitude: -30.0322 + 0.0091 })])).toBe(1); // ~1.012 m
    expect(p('rota', [visita('a'), visita('a', { dia: '2026-12-16' })])).toBe(1);
  });
  test('Pé na estrada: três bairros', () => {
    const v = ['Zona Norte', 'Zona Sul', 'Azenha'].map((bairro, i) => visita(`z${i}`, { bairro }));
    expect(p('tres', v.slice(0, 2))).toBe(2);
    expect(p('tres', v)).toBe(3);
  });
  test('Freguês da casa: dois dias da mesma semana', () => {
    expect(p('fiel', [visita('a', { dia: '2026-12-14' }), visita('a')])).toBe(2);
    expect(p('fiel', [visita('a', { dia: '2026-12-13' }), visita('a')])).toBe(1); // domingo é da semana anterior
  });
});

describe('emblemas', () => {
  const p = (id: string, v: Visita[]) => progressoEmblema(emblema(id), v);
  test('contagens e repetição', () => {
    expect(p('gole', varias(1))).toBe(1);
    expect([p('bf', varias(4)), p('bf', varias(5))]).toEqual([4, 5]);
    expect(p('bf', [visita('a'), visita('a', { dia: '2026-12-18' })])).toBe(1);
    expect(p('cb', varias(5, { bairro: 'Cidade Baixa' }))).toBe(5);
    expect(p('ce', varias(8, { bairro: 'Centro Histórico' }))).toBe(8);
    expect([p('vinte', varias(24)), p('vinte', varias(25))]).toEqual([24, 25]);
    expect(p('volta', varias(8).map((v, i) => ({ ...v, bairro: `b${i}` })))).toBe(8);
  });
  test('Madrugador antes das 8h', () => {
    expect([p('cedo', [visita('a', { hora: 7 })]), p('cedo', [visita('a', { hora: 8 })])]).toEqual([1, 0]);
  });
  test('Domingo de Brique', () => {
    const dom = '2026-12-20';
    expect(p('brique', [visita('a', { dia: dom })])).toBe(1);
    expect(p('brique', [visita('a', { dia: dom, bairro: 'Farroupilha' })])).toBe(1);
    expect(p('brique', [visita('a', { dia: dom, bairro: 'Azenha' })])).toBe(0);
    expect(p('brique', [visita('a')])).toBe(0);
  });
});

describe('datas em Porto Alegre', () => {
  test('meia-noite vira o dia', () => {
    expect(momentoLocal(new Date('2026-12-18T02:59:59Z'))).toEqual({ dia: '2026-12-17', hora: 23 });
    expect(momentoLocal(new Date('2026-12-18T03:00:00Z'))).toEqual({ dia: '2026-12-18', hora: 0 });
  });
  test('semana vai de segunda a domingo, inclusive na virada do ano', () => {
    expect(semanaDe('2026-12-20')).toBe('2026-12-14');
    expect(semanaDe('2026-12-21')).toBe('2026-12-21');
    expect(semanaDe('2027-01-01')).toBe('2026-12-28');
  });
});

describe('batalha', () => {
  test('sem pontos não há líder', () => {
    expect(lider([])).toBeNull();
    expect(placar([])).toHaveLength(8);
  });
  test('no empate lidera quem chegou antes', () => {
    expect(lider([{ bairro: 'Bom Fim', pontos: 50, atingidoEm: 2 }, { bairro: 'Rio Branco', pontos: 50, atingidoEm: 1 }])).toBe('Rio Branco');
  });
  test('bairro fora da disputa não aparece no placar', () => {
    expect(lider([{ bairro: 'Azenha', pontos: 500, atingidoEm: 1 }])).toBeNull();
  });
});

test('distância entre pontos iguais é zero', () => expect(metrosEntre(visita('a'), visita('b'))).toBe(0));
