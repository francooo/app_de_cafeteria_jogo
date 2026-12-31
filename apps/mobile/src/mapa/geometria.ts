import contornos from '../dados/contornos.json';

/**
 * O mapa usa um plano próprio: 1 unidade = 0,0001 grau nos dois eixos, origem em -51,25 / -30,00,
 * e y cresce para o sul. A ilustração usa graus iguais nos dois eixos, então encaixa sem distorção.
 */
export type Ponto = { x: number; y: number };
export type Alvo = Ponto & { z: number };

export const paraMundo = (longitude: number, latitude: number): Ponto =>
  ({ x: (longitude + 51.25) * 1e4, y: (-30 - latitude) * 1e4 });

/** Onde a ilustração fica: 2920 × 3440 pixels, com 4 pixels por unidade. */
export const IMAGEM = { x: 30, y: -90, largura: 730, altura: 860 };
/** Posição inicial: Bom Fim. `z` é a quantidade de pontos de tela por unidade. */
export const CENTRAL: Alvo = { x: 352, y: 322, z: 1.85 };
export const LIMITES = { zMin: 0.15, zMax: 6, xMin: -200, xMax: 2300, yMin: -450, yMax: 2300 };

export const CIDADE = contornos.cidade as [number, number][];
export const BAIRROS = contornos.bairros as { nome: string; pontos: [number, number][] }[];

export function limitar(v: number, min: number, max: number) {
  'worklet';
  return Math.max(min, Math.min(max, v));
}

/** Raio da cabeça do pino em pontos de tela. Quase não muda com o zoom. */
export function raioPino(z: number) {
  'worklet';
  return limitar(8 * Math.pow(z / 0.9, 0.6), 2.6, 14);
}

export const poligonoDe = (bairro: string) => BAIRROS.find((b) => b.nome === bairro)?.pontos;

function caixa(pontos: Ponto[]) {
  const xs = pontos.map((p) => p.x), ys = pontos.map((p) => p.y);
  const x = Math.min(...xs), y = Math.min(...ys);
  return { x, y, largura: Math.max(...xs) - x, altura: Math.max(...ys) - y };
}

export function centroDe(bairro: string): Ponto | null {
  const p = poligonoDe(bairro);
  if (!p) return null;
  const c = caixa(p.map(([x, y]) => ({ x, y })));
  return { x: c.x + c.largura / 2, y: c.y + c.altura / 2 };
}

function dentro(p: [number, number][], x: number, y: number) {
  let r = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i]!, [xj, yj] = p[j]!;
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) r = !r;
  }
  return r;
}

export const bairroNoPonto = (x: number, y: number) => BAIRROS.find((b) => dentro(b.pontos, x, y))?.nome ?? null;

/** Zona Norte, Leste e Sul não têm contorno: enquadra os cafés delas. */
export function alvoDoBairro(bairro: string, cafes: Ponto[]): Alvo {
  const centro = centroDe(bairro);
  if (centro) return { x: centro.x, y: centro.y + 20, z: 1.75 };
  if (cafes.length === 0) return CENTRAL;
  const c = caixa(cafes);
  const z = limitar(Math.min(330 / Math.max(c.largura, 1), 460 / Math.max(c.altura, 1)), 0.2, 2.2);
  return { x: c.x + c.largura / 2, y: c.y + c.altura / 2 + 40, z };
}

export const alvoDoCafe = (p: Ponto, zAtual: number): Alvo => ({ x: p.x, y: p.y + 14, z: Math.max(2.2, zAtual) });

/** Café mais próximo em até 24 pontos do dedo, inclusive os que viraram ponto. Devolve o índice ou -1. */
export function cafeNoPonto(cafes: Ponto[], x: number, y: number, z: number) {
  const altura = (raioPino(z) * 1.6) / z;
  let melhor = -1, menor = 24 / z;
  cafes.forEach((c, i) => {
    const d = Math.hypot(c.x - x, c.y - altura - y);
    if (d < menor) { menor = d; melhor = i; }
  });
  return melhor;
}
