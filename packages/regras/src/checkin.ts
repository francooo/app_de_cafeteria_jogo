import { PONTOS_BAIRRO } from './batalha.ts';
import { EMBLEMAS, XP_EMBLEMA, progressoEmblema } from './emblemas.ts';
import { MISSOES, chaveMissao, progressoMissao } from './missoes.ts';
import { nivelDe } from './nivel.ts';
import type { Visita } from './tipos.ts';

export type Estado = {
  xp: number;
  visitas: readonly Visita[];
  /** Chaves de `chaveMissao`. */
  missoesPagas: ReadonlySet<string>;
  emblemas: ReadonlySet<string>;
};

export type Ganho =
  | { tipo: 'visita'; primeira: boolean; xp: number }
  | { tipo: 'bonus_lider'; xp: number }
  | { tipo: 'pontos_bairro'; bairro: string; pontos: number }
  | { tipo: 'missao'; id: string; nome: string; chave: string; xp: number }
  | { tipo: 'emblema'; id: string; nome: string; xp: number };

export type Resultado =
  | { ok: false; motivo: 'ja_fez_hoje' }
  | { ok: true; ganhos: Ganho[]; xpGanho: number; xpTotal: number; nivelAntes: number; nivelDepois: number };

export function xpDaVisita(primeira: boolean, noBairroLider: boolean) {
  const base = primeira ? 25 : 10;
  return { base, bonus: noBairroLider ? Math.round(base * 1.5) - base : 0 };
}

/** `liderAntes` é o bairro líder antes desta visita. */
export function processarCheckin(estado: Estado, nova: Visita, liderAntes: string | null): Resultado {
  const { visitas } = estado;
  if (visitas.some((v) => v.cafeId === nova.cafeId && v.dia === nova.dia)) return { ok: false, motivo: 'ja_fez_hoje' };

  const primeira = !visitas.some((v) => v.cafeId === nova.cafeId);
  const { base, bonus } = xpDaVisita(primeira, nova.bairro === liderAntes);
  const ganhos: Ganho[] = [{ tipo: 'visita', primeira, xp: base }];
  if (bonus) ganhos.push({ tipo: 'bonus_lider', xp: bonus });
  ganhos.push({ tipo: 'pontos_bairro', bairro: nova.bairro, pontos: PONTOS_BAIRRO });

  const todas = [...visitas, nova];
  for (const m of MISSOES) {
    const chave = chaveMissao(m, nova.dia);
    if (!estado.missoesPagas.has(chave) && progressoMissao(m, todas, nova.dia) >= m.alvo) {
      ganhos.push({ tipo: 'missao', id: m.id, nome: m.nome, chave, xp: m.xp });
    }
  }
  for (const e of EMBLEMAS) {
    if (!estado.emblemas.has(e.id) && progressoEmblema(e, todas) >= e.alvo) {
      ganhos.push({ tipo: 'emblema', id: e.id, nome: e.nome, xp: XP_EMBLEMA });
    }
  }

  const xpGanho = ganhos.reduce((s, g) => s + ('xp' in g ? g.xp : 0), 0);
  const xpTotal = estado.xp + xpGanho;
  return { ok: true, ganhos, xpGanho, xpTotal, nivelAntes: nivelDe(estado.xp), nivelDepois: nivelDe(xpTotal) };
}
