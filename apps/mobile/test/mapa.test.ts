import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { contarBairros, filtrar, indiceDaFoto, ordenar, pertinho, textoDistancia, type Cafe } from '../src/cafes/lista';
import cafeterias from '../src/dados/cafeterias.json';
import { FORA_DO_FILTRO, POR_VISITAR, VISITADO, aglomerar, nivelDoZoom } from '../src/mapa/aglomeracao';
import {
  BAIRROS, CENTRAL, LIMITES, alvoDoBairro, bairroNoPonto, cafeNoPonto, centroDe, contornoDe, paraMundo, raioPino,
} from '../src/mapa/geometria';

const cafes = cafeterias as Cafe[];
const pontos = cafes.map((c) => paraMundo(c.longitude, c.latitude));

describe('geometria', () => {
  test('a câmera abre no Bom Fim, como em docs/06-mapa.md', () => {
    const inicio = paraMundo(-51.2148, -30.0322);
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
  test('estão os 94 bairros oficiais e o aeroporto, cada um com o nome dentro do próprio contorno', () => {
    expect(BAIRROS).toHaveLength(95);
    // Um condomínio de ilhas não tem meio em terra firme.
    const fora = BAIRROS.filter((b) => b.nome !== 'Arquipélago')
      .filter((b) => { const c = centroDe(b.nome)!; return bairroNoPonto(c.x, c.y) !== b.nome; });
    expect(fora.map((b) => b.nome)).toEqual([]);
  });
  test('todo bairro cabe inteiro na tela ao ser escolhido', () => {
    for (const { nome, aneis } of BAIRROS) {
      const a = alvoDoBairro(nome, []);
      const maior = [...aneis].sort((p, q) => q.length - p.length)[0]!;
      for (const [x, y] of maior) {
        expect(Math.abs(x - a.x) * a.z).toBeLessThan(180); expect(Math.abs(y - a.y) * a.z).toBeLessThan(300);
      }
    }
  });
  test('todo café tem bairro com contorno, e ele combina com a posição', () => {
    const errados = cafes.filter((c, i) => {
      if (!contornoDe(c.bairro)) return true;
      const b = bairroNoPonto(pontos[i]!.x, pontos[i]!.y);
      return b !== null && b !== c.bairro;
    });
    // Três do pacote original, em cima da divisa.
    expect(errados.length).toBeLessThanOrEqual(3);
    expect(cafes.filter((c) => c.bairro === 'Teresópolis')).toHaveLength(4);
  });
  test('há desenho detalhado em todo lugar com café e em todo bairro', () => {
    // Lido como texto: fora do app, não há quem carregue as imagens.
    const lista = readFileSync(new URL('../src/mapa/quadros.ts', import.meta.url), 'utf8');
    const tem = (x: number, y: number) => lista.includes(`/4_${Math.floor(x / 256)}_${Math.floor(y / 256)}.webp`);
    expect(pontos.filter((p) => !tem(p.x, p.y))).toEqual([]);
    expect(BAIRROS.flatMap((b) => b.aneis.flat()).filter(([x, y]) => !tem(x, y))).toEqual([]);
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
  test.each([0.2, 0.5, 1, 1.85, 2.2, 5.9])('com zoom %s nenhum pino encosta em outro', (z) => {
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
  test('dados do pacote: 623 cafés, ids únicos, 68 bairros e 9 sem endereço', () => {
    expect(new Set(cafes.map((c) => c.id)).size).toBe(623);
    expect(contarBairros(cafes)).toHaveLength(68);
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
