import { diaDaSemana } from './datas.ts';
import type { Visita } from './tipos.ts';

export const XP_EMBLEMA = 50;
export type Emblema = { id: string; nome: string; alvo: number; contar: (v: readonly Visita[]) => number };

const cafesEm = (v: readonly Visita[], bairro?: string) =>
  new Set(v.filter((x) => !bairro || x.bairro === bairro).map((x) => x.cafeId)).size;

/** Ordem fixa: é a da tela 13. */
export const EMBLEMAS: readonly Emblema[] = [
  { id: 'gole', nome: 'Primeiro gole', alvo: 1, contar: (v) => v.length },
  { id: 'bf', nome: 'Explorador do Bom Fim', alvo: 5, contar: (v) => cafesEm(v, 'Bom Fim') },
  { id: 'cedo', nome: 'Madrugador', alvo: 1, contar: (v) => v.filter((x) => x.hora < 8).length },
  { id: 'cb', nome: 'Lenda da Cidade Baixa', alvo: 5, contar: (v) => cafesEm(v, 'Cidade Baixa') },
  { id: 'ce', nome: 'Alma do Centro', alvo: 8, contar: (v) => cafesEm(v, 'Centro Histórico') },
  {
    id: 'brique', nome: 'Domingo de Brique', alvo: 1,
    contar: (v) => v.filter((x) => diaDaSemana(x.dia) === 0 && ['Bom Fim', 'Farroupilha'].includes(x.bairro)).length,
  },
  { id: 'volta', nome: 'Volta à cidade', alvo: 8, contar: (v) => new Set(v.map((x) => x.bairro)).size },
  { id: 'vinte', nome: 'Cafezeiro de carteirinha', alvo: 25, contar: (v) => cafesEm(v) },
];

export const progressoEmblema = (e: Emblema, v: readonly Visita[]) => Math.min(e.alvo, e.contar(v));
