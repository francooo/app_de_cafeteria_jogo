import contornos from '../dados/contornos.json';

/**
 * O mapa usa um plano próprio: 1 unidade = 0,0001 grau nos dois eixos, origem em -51,25 / -30,00,
 * e y cresce para o sul. A ilustração usa graus iguais nos dois eixos, então encaixa sem distorção.
 */
export type Ponto = { x: number; y: number };
export type Alvo = Ponto & { z: number };

export const paraMundo = (longitude: number, latitude: number): Ponto =>
  ({ x: (longitude + 51.25) * 1e4, y: (-30 - latitude) * 1e4 });

/** Posição inicial: Bom Fim. `z` é a quantidade de pontos de tela por unidade. */
export const CENTRAL: Alvo = { x: 352, y: 322, z: 1.85 };
export const LIMITES = { zMin: 0.2, zMax: 6, xMin: -550, xMax: 2350, yMin: -750, yMax: 2750 };

type Anel = [number, number][];
/** Os 94 bairros oficiais e o aeroporto, que não pertence a nenhum. O Arquipélago tem um anel por ilha. */
export const BAIRROS = contornos as { nome: string; aneis: Anel[] }[];

export function limitar(v: number, min: number, max: number) {
  'worklet';
  return Math.max(min, Math.min(max, v));
}

/** Raio da cabeça do pino em pontos de tela. Quase não muda com o zoom. */
export function raioPino(z: number) {
  'worklet';
  return limitar(8 * Math.pow(z / 0.9, 0.6), 2.6, 14);
}

export const contornoDe = (bairro: string) => BAIRROS.find((b) => b.nome === bairro)?.aneis;

function caixa(pontos: Ponto[]) {
  const xs = pontos.map((p) => p.x), ys = pontos.map((p) => p.y);
  const x = Math.min(...xs), y = Math.min(...ys);
  return { x, y, largura: Math.max(...xs) - x, altura: Math.max(...ys) - y };
}
/** Ilhotas não contam: Tristeza, por exemplo, tem uma longe da margem. */
function caixaDe(aneis: Anel[]) {
  const caixas = aneis.map((a) => caixa(a.map(([x, y]) => ({ x, y }))));
  const maior = Math.max(...caixas.map((c) => c.largura * c.altura));
  return caixa(caixas.filter((c) => c.largura * c.altura > maior * 0.1)
    .flatMap((c) => [{ x: c.x, y: c.y }, { x: c.x + c.largura, y: c.y + c.altura }]));
}

function dentro(p: Anel, x: number, y: number) {
  let r = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [xi, yi] = p[i]!, [xj, yj] = p[j]!;
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) r = !r;
  }
  return r;
}
const contem = (aneis: Anel[], x: number, y: number) => aneis.some((a) => dentro(a, x, y));

/** Onde fica o nome: o meio do bairro ou, se ele faz curva e o meio cai fora, o ponto mais folgado da linha do meio. */
export function centroDe(bairro: string): Ponto | null {
  const aneis = contornoDe(bairro);
  if (!aneis) return null;
  const c = caixaDe(aneis), x = c.x + c.largura / 2, y = c.y + c.altura / 2;
  if (contem(aneis, x, y)) return { x, y };
  let melhor = { x, y }, maior = 0, inicio = 0, corrida = 0;
  for (let i = 0; i <= 200; i++) {
    const px = c.x + (c.largura * i) / 200;
    if (contem(aneis, px, y)) {
      if (corrida++ === 0) inicio = px;
      if (corrida > maior) { maior = corrida; melhor = { x: (inicio + px) / 2, y }; }
    } else corrida = 0;
  }
  return melhor;
}

export const bairroNoPonto = (x: number, y: number) => BAIRROS.find((b) => contem(b.aneis, x, y))?.nome ?? null;

/** Enquadra o bairro inteiro. Sem contorno conhecido, enquadra os cafés dele. */
export function alvoDoBairro(bairro: string, cafes: Ponto[]): Alvo {
  const aneis = contornoDe(bairro);
  if (!aneis && cafes.length === 0) return CENTRAL;
  const c = aneis ? caixaDe(aneis) : caixa(cafes);
  const z = limitar(Math.min(330 / Math.max(c.largura, 1), 460 / Math.max(c.altura, 1)), LIMITES.zMin, 1.75);
  return { x: c.x + c.largura / 2, y: c.y + c.altura / 2 + 35 / z, z };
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
