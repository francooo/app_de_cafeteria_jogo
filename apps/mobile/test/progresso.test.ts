import { BAIRROS_BATALHA, processarCheckin, type Visita } from '@bah/regras';
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';
import { VAZIO, type Progresso } from '../src/checkin/regras';
import {
  avisosDe, haQuanto, inicioDoDia, parteNaSemana, passaporte, posicaoDe, segundaPassada, situacaoDasMissoes, tempoRestante, type Batalha,
} from '../src/progresso/regras';

const hoje = '2027-01-13'; // quarta
const v = (cafeId: string, bairro: string, dia: string, hora = 12): Visita => ({ cafeId, bairro, dia, hora, latitude: -30.03, longitude: -51.21 });
const com = (...visitas: Visita[]): Progresso => ({ ...VAZIO, visitas });
const feitos = (p: Progresso, dia = hoje) => Object.fromEntries(situacaoDasMissoes(p, dia).map((x) => [x.missao.id, x.feito]));

test('missões do dia e da semana, com a virada', () => {
  const p = com(v('a', 'Bom Fim', '2027-01-11'), v('b', 'Rio Branco', hoje, 9));
  expect(feitos(p)).toEqual({ cedo: 1, novo: 1, rota: 2, tres: 2, fiel: 1 });
  expect(feitos(p, '2027-01-14')).toEqual({ cedo: 0, novo: 0, rota: 2, tres: 2, fiel: 1 });
  expect(feitos(p, '2027-01-18')).toEqual({ cedo: 0, novo: 0, rota: 0, tres: 0, fiel: 0 });
});

test('missão paga aparece concluída mesmo sem a visita na lista', () => {
  const m = situacaoDasMissoes({ ...VAZIO, missoesPagas: ['tres:2027-01-11'] }, hoje).find((x) => x.missao.id === 'tres')!;
  expect(m).toMatchObject({ feito: 3, concluida: true });
});

test('o app mostra como concluída a mesma missão que o servidor paga', () => {
  const nova = v('b', 'Bom Fim', hoje, 9);
  const antes = [v('a', 'Bom Fim', '2027-01-12')];
  const r = processarCheckin({ xp: 0, visitas: antes, missoesPagas: new Set(), emblemas: new Set() }, nova, null);
  if (!r.ok) throw new Error();
  const pagas = r.ganhos.flatMap((g) => (g.tipo === 'missao' ? [g.id] : []));
  expect(situacaoDasMissoes(com(...antes, nova), hoje).filter((x) => x.concluida).map((x) => x.missao.id)).toEqual(pagas);
});

test('prazo da batalha acaba na segunda, 0h de Porto Alegre', () => {
  expect(segundaPassada(hoje)).toBe(Date.parse('2027-01-11T03:00:00Z'));
  expect(tempoRestante(hoje, Date.parse('2027-01-14T13:00:00Z'))).toBe('3d 14h');
  expect(tempoRestante('2027-01-17', Date.parse('2027-01-17T23:30:00Z'))).toBe('3h');
  expect(tempoRestante('2027-01-17', Date.parse('2027-01-18T02:40:00Z'))).toBe('20 min');
  expect(tempoRestante('2027-01-17', Date.parse('2027-01-18T05:00:00Z'))).toBe('0 min');
});

test('posição do time e quanto falta', () => {
  const placar = [{ bairro: 'Bom Fim', pontos: 75 }, { bairro: 'Cidade Baixa', pontos: 50 }];
  expect(posicaoDe(placar, 'Cidade Baixa')).toEqual({ lugar: 2, pontos: 50, falta: 25 });
  expect(posicaoDe(placar, 'Bom Fim')!.falta).toBe(0);
  expect(posicaoDe(placar, null)).toBeNull();
});

test('passaporte conta cafés diferentes e põe os visitados na frente', () => {
  const p = com(v('a', 'Santana', '2027-01-11'), v('a', 'Santana', hoje), v('b', 'Bom Fim', hoje), v('c', 'Bom Fim', hoje));
  const bairros = [{ nome: 'Centro Histórico', quantidade: 80 }, { nome: 'Bom Fim', quantidade: 26 }, { nome: 'Santana', quantidade: 21 }];
  expect(passaporte(p, bairros).map((b) => [b.nome, b.visitados])).toEqual([['Bom Fim', 2], ['Santana', 1], ['Centro Histórico', 0]]);
});

test('a parte da pessoa na semana passada', () => {
  const p = com(v('a', 'Bom Fim', '2027-01-04'), v('b', 'Bom Fim', '2027-01-10'), v('c', 'Bom Fim', '2027-01-11'));
  expect(parteNaSemana(p, '2027-01-04')).toEqual({ checkins: 2, pontos: 50 });
});

test('avisos: ordem, preferências e semana sem pontos', () => {
  const batalha = (pontos: number): Batalha => ({ semana: '2027-01-11', placar: [], anterior: { semana: '2027-01-04', placar: [{ bairro: 'Bom Fim', pontos }] } });
  const p = { ...VAZIO, ganhosEm: { gole: inicioDoDia('2027-01-12') } };
  const tipos = (b: Batalha | null, missoes = true, bat = true) => avisosDe(p, b, { missoes, batalha: bat }, hoje).map((a) => a.tipo);
  expect(tipos(batalha(25))).toEqual(['emblema', 'resultado', 'missoes']);
  expect(tipos(batalha(0))).toEqual(['emblema', 'missoes']);
  expect(tipos(null)).toEqual(['emblema', 'missoes']);
  expect(tipos(batalha(25), false, false)).toEqual(['emblema']);
});

test('há quanto tempo', () => {
  const agora = Date.parse('2027-01-13T15:00:00Z');
  const ha = (horas: number) => haQuanto(agora - horas * 3_600_000, agora);
  expect([0.5, 1, 23, 60, 24 * 20].map(ha)).toEqual(['agora há pouco', 'há 1 h', 'há 23 h', 'segunda, 0h', '24/12']);
});

test('todo bairro da batalha tem flâmula e bandeira', () => {
  const ler = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
  for (const b of BAIRROS_BATALHA) {
    const chave = new RegExp(`${b.includes(' ') ? `'${b}'` : b}: `);
    expect(ler('../src/progresso/imagens.ts')).toMatch(chave);
    expect(ler('../src/componentes/Flamulas.tsx')).toMatch(chave);
  }
});
