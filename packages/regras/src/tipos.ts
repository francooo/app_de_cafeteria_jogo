import type { Posicao } from './distancia.ts';

/** As listas de visitas vão sempre da mais antiga para a mais nova. */
export type Visita = Posicao & { cafeId: string; bairro: string; dia: string; hora: number };
