import { describe, expect, test } from 'vitest';
import { contarBairros, filtrar, indiceDaFoto, ordenar, pertinho, textoDistancia, type Cafe } from '../src/cafes/lista';
import cafeterias from '../src/dados/cafeterias.json';
import { FORA_DO_FILTRO, POR_VISITAR, VISITADO, aglomerar, nivelDoZoom } from '../src/mapa/aglomeracao';
import {
  BAIRROS, CENTRAL, IMAGEM, LIMITES, alvoDoBairro, bairroNoPonto, cafeNoPonto, centroDe, paraMundo, raioPino,
} from '../src/mapa/geometria';

const cafes = cafeterias as Cafe[];
const pontos = cafes.map((c) => paraMundo(c.longitude, c.latitude));

describe('geometria', () => {
  test('a imagem encaixa nos cantos de docs/06-mapa.md e a câmera abre no Bom Fim', () => {
    const no = paraMundo(-51.247, -29.991), se = paraMundo(-51.174, -30.077), inicio = paraMundo(-51.2148, -30.0322);
    expect(no.x).toBeCloseTo(IMAGEM.x); expect(no.y).toBeCloseTo(IMAGEM.y);
    expect(se.x).toBeCloseTo(IMAGEM.x + IMAGEM.largura); expect(se.y).toBeCloseTo(IMAGEM.y + IMAGEM.altura);
    expect(inicio.x).toBeCloseTo(CENTRAL.x); expect(inicio.y).toBeCloseTo(CENTRAL.y);
    expect(bairroNoPonto(CENTRAL.x, CENTRAL.y)).toBe('Bom Fim');
  });
  test('todos os cafés ficam ao alcance da câmera', () => {
    for (const p of pontos) {
      expect(p.x).toBeGreaterThan(LIMITES.xMin); expect(p.x).toBeLessThan(LIMITES.xMax);
      expect(p.y).toBeGreaterThan(LIMITES.yMin); expect(p.y).toBeLessThan(LIMITES.yMax);
    }
  });
  test('raio do pino fica entre 2,6 e 14', () => {
    expect(raioPino(0.01)).toBe(2.6); expect(raioPino(0.9)).toBe(8); expect(raioPino(6)).toBe(14);
  });
  test('bairro com contorno centraliza nele; zona sem contorno enquadra os cafés', () => {
    expect(alvoDoBairro('Bom Fim', [])).toEqual({ x: centroDe('Bom Fim')!.x, y: centroDe('Bom Fim')!.y + 20, z: 1.75 });
    const sul = pontos.filter((_, i) => cafes[i]!.bairro === 'Zona Sul'), a = alvoDoBairro('Zona Sul', sul);
    for (const p of sul) expect(Math.abs(p.x - a.x) * a.z).toBeLessThan(195);
  });
  test('todo bairro da lista tem contorno, menos as três zonas', () => {
    const sem = contarBairros(cafes).map((b) => b.nome).filter((n) => !BAIRROS.some((b) => b.nome === n));
    expect(sem.sort()).toEqual(['Zona Leste', 'Zona Norte', 'Zona Sul']);
  });
  test('o toque acha o café mais próximo em até 24 pontos', () => {
    const c = [{ x: 0, y: 0 }, { x: 30, y: 0 }], cabeca = -raioPino(1) * 1.6;
    expect(cafeNoPonto(c, 2, cabeca, 1)).toBe(0);
    expect(cafeNoPonto(c, 20, cabeca, 1)).toBe(1);
    expect(cafeNoPonto(c, -25, cabeca, 1)).toBe(-1);
    expect(cafeNoPonto(c, -23, cabeca, 1)).toBe(0);
  });
});

describe('aglomeração', () => {
  const marcas = pontos.map((p, i) => ({ ...p, tipo: i % 50 === 0 ? VISITADO : i % 3 ? POR_VISITAR : FORA_DO_FILTRO }));
  const inteiros = aglomerar(marcas);
  test.each([0.15, 0.5, 1, 1.85, 2.2, 5.9])('com zoom %s nenhum pino encosta em outro', (z) => {
    const n = nivelDoZoom(z), r = raioPino(z) / z;
    const pinos = marcas.filter((_, i) => inteiros[i]! & (1 << n));
    expect(pinos.length).toBeGreaterThan(0);
    const choques = pinos.filter((a) => pinos.some((b) =>
      a !== b && Math.abs(a.x - b.x) < r * 2 && Math.abs(a.y - b.y) < r * 2.3));
    expect(choques).toEqual([]);
  });
  test('aproximar mostra mais pinos', () => {
    const quantos = (z: number) => inteiros.filter((m) => m & (1 << nivelDoZoom(z))).length;
    expect(quantos(6)).toBeGreaterThan(quantos(1.85)); expect(quantos(1.85)).toBeGreaterThan(quantos(0.3));
  });
  test('no mesmo lugar, o visitado ganha do que falta e do fora do filtro', () => {
    const m = aglomerar([{ x: 5, y: 5, tipo: FORA_DO_FILTRO }, { x: 5, y: 5, tipo: POR_VISITAR }, { x: 5, y: 5, tipo: VISITADO }]);
    expect(m).toEqual([0, 0, 2 ** 24 - 1]);
  });
});

describe('lista', () => {
  test('dados do pacote: 623 cafés, ids únicos, 23 bairros e 9 sem endereço', () => {
    expect(new Set(cafes.map((c) => c.id)).size).toBe(623);
    expect(contarBairros(cafes)).toHaveLength(23);
    expect(contarBairros(cafes)[0]).toEqual({ nome: 'Centro Histórico', quantidade: 80 });
    expect(cafes.filter((c) => !c.endereco)).toHaveLength(9);
  });
  test('busca sem acento, por partes e por rua, com filtro de bairro', () => {
    expect(filtrar(cafes, 'cafe angelica', null).map((c) => c.nome)).toContain('Café Angélica');
    expect(filtrar(cafes, '  ODE   cafe ', null).map((c) => c.nome)).toContain('Ode Café');
    expect(filtrar(cafes, 'felipe camarao', 'Bom Fim').length).toBeGreaterThan(0);
    expect(filtrar(cafes, '', 'Bom Fim')).toHaveLength(26);
    expect(filtrar(cafes, 'cafe da lua', null)).toHaveLength(0);
  });
  test('ordem alfabética com número', () => {
    expect(ordenar(cafes).slice(0, 2).map((c) => c.nome)).toEqual(['¡Qué Bueno!', '11 Black CafÉ Chopp']);
  });
  test('pertinho: até 3, em ordem, sem o próprio café', () => {
    const ode = cafes.find((c) => c.nome === 'Ode Café')!, p = pertinho(ode, cafes);
    expect(p).toHaveLength(3);
    expect(p[0]!.cafe.nome).toBe('Viena Café');
    expect(p.some((x) => x.cafe.id === ode.id)).toBe(false);
    expect([textoDistancia(9), textoDistancia(12), textoDistancia(118)]).toEqual(['Ao lado', '10 m', '120 m']);
  });
  test('as fotos ficam bem espalhadas', () => {
    const conta = new Array<number>(8).fill(0);
    for (const c of cafes) conta[indiceDaFoto(c.id, 8)]!++;
    expect(Math.min(...conta)).toBeGreaterThan(50);
  });
});
