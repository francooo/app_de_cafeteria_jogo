import { EMBLEMAS, MISSOES, processarCheckin } from '@bah/regras';
import { describe, expect, test } from 'vitest';
import { DICAS } from '../src/progresso/regras';
import type { Cafe } from '../src/cafes/lista';
import {
  VAZIO, avaliar, comVisita, comoGanhou, liderDe, milhar, missaoDaFicha, novaChave, quando, textoDaRecusa, textoLonge, type Progresso,
} from '../src/checkin/regras';

const cafe: Cafe = { id: 'a', nome: 'A', bairro: 'Bom Fim', endereco: null, latitude: -30.03, longitude: -51.21 };
const aMetros = (m: number) => ({ latitude: cafe.latitude + m / 111_194.9, longitude: cafe.longitude, precisao: 10, simulada: false });
const visita = (dia: string, hora = 9) => ({ cafeId: 'a', bairro: 'Bom Fim', latitude: -30.03, longitude: -51.21, dia, hora });
const com = (...dias: string[]): Progresso => ({ ...VAZIO, visitas: dias.map((d) => visita(d)) });

describe('presença', () => {
  test('vale até 100 m, como na API', () => {
    expect(avaliar(aMetros(99), cafe).tipo).toBe('perto');
    expect(avaliar(aMetros(101), cafe)).toMatchObject({ tipo: 'longe' });
  });
  test('recusa posição simulada ou sem precisão, mesmo no lugar certo', () => {
    expect(avaliar({ ...aMetros(0), simulada: true }, cafe).tipo).toBe('simulada');
    expect(avaliar({ ...aMetros(0), precisao: 101 }, cafe).tipo).toBe('imprecisa');
    expect(avaliar({ ...aMetros(0), precisao: Infinity }, cafe).tipo).toBe('imprecisa');
  });
  test('a distância mostrada nunca parece dentro do limite', () => {
    expect(textoLonge(100.3)).toBe('101 m');
    expect([850, 999.6, 1234, 9_960, 23_400, 1_234_567].map(textoLonge)).toEqual(['850 m', '1,0 km', '1,2 km', '10 km', '23 km', '1.235 km']);
  });
});

test('só recusas definitivas tiram a visita da fila', () => {
  expect(textoDaRecusa('ja_fez_hoje')).toBeTruthy();
  for (const c of ['sem_conexao', 'interno', 'nao_autorizado', 'nao_encontrado', 'desconhecido', 'toString']) expect(textoDaRecusa(c)).toBeUndefined();
});

test('a visita confirmada entra uma vez, com missões e emblemas', () => {
  const r = processarCheckin({ xp: 0, visitas: [], missoesPagas: new Set(), emblemas: new Set() }, visita('2027-01-13', 12), null);
  if (!r.ok) throw new Error();
  const um = comVisita(VAZIO, cafe, { dia: '2027-01-13', hora: 12 }, r);
  expect(um).toMatchObject({ missoesPagas: ['novo:2027-01-13'], emblemas: ['gole'] });
  expect(um.visitas).toEqual([visita('2027-01-13', 12)]);
  expect(comVisita(um, cafe, { dia: '2027-01-13', hora: 12 }, r)).toBe(um);
});

test('o líder guardado vence na virada da semana', () => {
  const p = { ...VAZIO, lider: 'Bom Fim', dia: '2027-01-15' };
  expect(liderDe(p, '2027-01-17')).toBe('Bom Fim'); // domingo
  expect(liderDe(p, '2027-01-18')).toBeNull();
  expect(liderDe(VAZIO, '2027-01-18')).toBeNull();
});

test('missão que combina com o momento da ficha', () => {
  const hoje = '2027-01-13'; // quarta
  expect(missaoDaFicha(VAZIO, 'a', hoje)).toEqual({ nome: 'Explorador', texto: 'Café novo pra você · +40 XP' });
  expect(missaoDaFicha({ ...VAZIO, missoesPagas: ['novo:2027-01-13'] }, 'a', hoje)).toBeNull();
  expect(missaoDaFicha(com('2027-01-11'), 'a', hoje)).toEqual({ nome: 'Freguês da casa', texto: 'Segunda visita · +60 XP' });
  expect(missaoDaFicha(com('2027-01-08'), 'a', hoje)?.texto).toBe('Dois dias na mesma semana · +60 XP');
  expect(missaoDaFicha(com(hoje), 'a', hoje)?.texto).toBe('Dois dias na mesma semana · +60 XP');
});

test('datas do histórico', () => {
  const em = (dia: string) => quando({ dia, hora: 9 }, '2027-01-13');
  expect(['2027-01-13', '2027-01-12', '2027-01-11', '2027-01-07', '2027-01-06', '2026-12-31'].map(em))
    .toEqual(['Hoje 9h', 'Ontem 9h', 'Seg 9h', 'Qui 9h', '06/01 9h', '31/12/2026 9h']);
});

test('todo emblema tem texto e imagem', async () => {
  const { readFileSync } = await import('node:fs');
  const tela = readFileSync(new URL('../src/progresso/imagens.ts', import.meta.url), 'utf8');
  for (const e of EMBLEMAS) {
    expect(comoGanhou(e.id)).not.toBe('');
    expect(tela.split(`  ${e.id}: require(`)).toHaveLength(MISSOES.some((m) => m.id === e.id) ? 4 : 3); // ganho e fechado
    expect(DICAS[e.id]).toBeDefined();
  }
});

test('números e chave do pedido', () => {
  expect([60, 1500, 1234567].map(milhar)).toEqual(['60', '1.500', '1.234.567']);
  // O mesmo formato que a API exige.
  expect(novaChave()).toMatch(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/);
  expect(novaChave()).not.toBe(novaChave());
});
