import { semanaDe } from './datas.ts';
import { metrosEntre } from './distancia.ts';
import type { Visita } from './tipos.ts';

type Contexto = { todas: readonly Visita[]; doPeriodo: readonly Visita[] };
export type Missao = {
  id: string; nome: string; descricao: string; periodo: 'diaria' | 'semanal'; alvo: number; xp: number;
  contar: (c: Contexto) => number;
};

const distintos = (l: Iterable<string>) => new Set(l).size;
const maior = (l: number[]) => l.reduce((a, b) => Math.max(a, b), 0);

export const MISSOES: readonly Missao[] = [
  {
    id: 'cedo', nome: 'Expresso matinal', descricao: 'Check-in antes das 10h', periodo: 'diaria', alvo: 1, xp: 40,
    contar: ({ doPeriodo }) => doPeriodo.filter((v) => v.hora < 10).length,
  },
  {
    id: 'novo', nome: 'Explorador', descricao: 'Descubra um café nunca visitado', periodo: 'diaria', alvo: 1, xp: 40,
    contar: ({ todas, doPeriodo }) => doPeriodo.filter((v) => todas.find((t) => t.cafeId === v.cafeId) === v).length,
  },
  {
    id: 'rota', nome: 'Rota do bairro', descricao: 'Visite 2 cafés num raio de 1 km', periodo: 'semanal', alvo: 2, xp: 80,
    contar: ({ doPeriodo }) => {
      const cafes = [...new Map(doPeriodo.map((v) => [v.cafeId, v])).values()];
      return maior(cafes.map((a) => cafes.filter((b) => metrosEntre(a, b) <= 1000).length));
    },
  },
  {
    id: 'tres', nome: 'Pé na estrada', descricao: 'Check-in em 3 bairros diferentes', periodo: 'semanal', alvo: 3, xp: 120,
    contar: ({ doPeriodo }) => distintos(doPeriodo.map((v) => v.bairro)),
  },
  {
    id: 'fiel', nome: 'Freguês da casa', descricao: 'Volte ao mesmo café em outro dia', periodo: 'semanal', alvo: 2, xp: 60,
    contar: ({ doPeriodo }) =>
      maior(doPeriodo.map((v) => distintos(doPeriodo.filter((o) => o.cafeId === v.cafeId).map((o) => o.dia)))),
  },
];

/** Dia ou segunda-feira da semana. Faz parte da chave de pagamento, para a missão semanal renovar. */
export const periodoDe = (m: Missao, dia: string) => (m.periodo === 'diaria' ? dia : semanaDe(dia));
export const chaveMissao = (m: Missao, dia: string) => `${m.id}:${periodoDe(m, dia)}`;

export function progressoMissao(m: Missao, todas: readonly Visita[], dia: string): number {
  const p = periodoDe(m, dia);
  return Math.min(m.alvo, m.contar({ todas, doPeriodo: todas.filter((v) => periodoDe(m, v.dia) === p) }));
}
