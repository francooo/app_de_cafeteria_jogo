import { LIMITES, limitar, raioPino, type Ponto } from './geometria';

export const VISITADO = 0, POR_VISITAR = 1, FORA_DO_FILTRO = 2;
export type Marca = Ponto & { tipo: number };

const NIVEIS = 24;
const LN_MIN = Math.log(LIMITES.zMin);
const PASSO = (Math.log(LIMITES.zMax) - LN_MIN) / NIVEIS;

export function nivelDoZoom(z: number) {
  'worklet';
  return limitar(Math.floor((Math.log(z) - LN_MIN) / PASSO + 1e-9), 0, NIVEIS - 1);
}

/**
 * Pinos que se encostariam viram pontos. A conta é feita uma vez para 24 faixas de zoom, e o desenho só consulta:
 * o bit `n` do número de cada café diz se ele é pino inteiro na faixa `n`. Quem tem prioridade (visitado, por
 * visitar, fora do filtro) ocupa o lugar primeiro. Cada faixa usa o seu menor zoom, em que os pinos são maiores
 * em relação ao mapa; assim eles nunca se encostam dentro dela.
 */
export function aglomerar(marcas: Marca[]): number[] {
  const inteiros = new Array<number>(marcas.length).fill(0);
  const ordem = marcas.map((_, i) => i).sort((a, b) => marcas[a]!.tipo - marcas[b]!.tipo || a - b);
  for (let n = 0; n < NIVEIS; n++) {
    const z = Math.exp(LN_MIN + n * PASSO);
    const dx = (raioPino(z) * 2) / z, dy = (raioPino(z) * 2.3) / z;
    const grade = new Map<number, number[]>();
    for (const i of ordem) {
      const { x, y } = marcas[i]!;
      const gx = Math.floor(x / dy) + 4096, gy = Math.floor(y / dy) + 4096;
      let livre = true;
      for (let a = -1; a < 2 && livre; a++) {
        for (let b = -1; b < 2 && livre; b++) {
          livre = !grade.get((gx + a) * 16384 + gy + b)?.some((j) =>
            Math.abs(marcas[j]!.x - x) < dx && Math.abs(marcas[j]!.y - y) < dy);
        }
      }
      if (!livre) continue;
      inteiros[i]! |= 1 << n;
      const chave = gx * 16384 + gy, celula = grade.get(chave);
      if (celula) celula.push(i);
      else grade.set(chave, [i]);
    }
  }
  return inteiros;
}
