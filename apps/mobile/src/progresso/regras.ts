import { EMBLEMAS, MISSOES, PONTOS_BAIRRO, chaveMissao, progressoMissao, semanaDe } from '@bah/regras';
import type { Progresso } from '../checkin/regras';

export type Linha = { bairro: string; pontos: number };
export type Batalha = { semana: string; placar: Linha[]; anterior: { semana: string; placar: Linha[] } };
/** `falta` é quanto separa o bairro do líder. */
export type Posicao = { lugar: number; pontos: number; falta: number };

export function situacaoDasMissoes(p: Progresso, hoje: string) {
  return MISSOES.map((m) => {
    const feito = progressoMissao(m, p.visitas, hoje);
    const concluida = feito >= m.alvo || p.missoesPagas.includes(chaveMissao(m, hoje));
    return { missao: m, feito: concluida ? m.alvo : feito, concluida };
  });
}

/** Porto Alegre não tem horário de verão desde 2019. */
export const inicioDoDia = (dia: string) => Date.parse(`${dia}T00:00:00-03:00`);
const DIA = 86_400_000;
export const segundaPassada = (hoje: string) => inicioDoDia(semanaDe(hoje));

export function tempoRestante(hoje: string, agora: number) {
  const minutos = Math.max(0, Math.ceil((segundaPassada(hoje) + 7 * DIA - agora) / 60_000));
  const d = Math.floor(minutos / 1440), h = Math.floor((minutos % 1440) / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h` : `${minutos} min`;
}

export function posicaoDe(placar: readonly Linha[], bairro: string | null): Posicao | null {
  const i = placar.findIndex((l) => l.bairro === bairro);
  return i < 0 ? null : { lugar: i + 1, pontos: placar[i]!.pontos, falta: placar[0]!.pontos - placar[i]!.pontos };
}

/** O que a pessoa fez numa semana. */
export function parteNaSemana(p: Progresso, semana: string) {
  const checkins = p.visitas.filter((v) => semanaDe(v.dia) === semana).length;
  return { checkins, pontos: checkins * PONTOS_BAIRRO };
}

export const bairrosVisitados = (p: Progresso) => new Set(p.visitas.map((v) => v.bairro)).size;

/** Visitados primeiro, do que tem mais cafés visitados para o que tem menos; depois, do maior para o menor. */
export function passaporte(p: Progresso, bairros: readonly { nome: string; quantidade: number }[]) {
  const porBairro = new Map<string, Set<string>>();
  for (const v of p.visitas) {
    if (!porBairro.has(v.bairro)) porBairro.set(v.bairro, new Set());
    porBairro.get(v.bairro)!.add(v.cafeId);
  }
  return bairros.map((b) => ({ ...b, visitados: porBairro.get(b.nome)?.size ?? 0 }))
    .sort((a, b) => b.visitados - a.visitados);
}

export type Aviso = {
  id: string; tipo: 'resultado' | 'missoes' | 'emblema'; titulo: string; em: number; emblema?: string;
};
/** Os avisos saem do próprio progresso: não há nada a enviar nem a guardar no servidor. */
export function avisosDe(
  p: Progresso, batalha: Batalha | null, prefere: { missoes: boolean; batalha: boolean }, hoje: string,
): Aviso[] {
  const semana = semanaDe(hoje), segunda = segundaPassada(hoje);
  const lista: Aviso[] = [];
  if (prefere.batalha && batalha?.semana === semana && batalha.anterior.placar[0]!.pontos > 0) {
    lista.push({ id: `resultado:${semana}`, tipo: 'resultado', titulo: 'Saiu o resultado da batalha', em: segunda });
  }
  if (prefere.missoes) lista.push({ id: `missoes:${semana}`, tipo: 'missoes', titulo: 'Tem missões novas na semana', em: segunda });
  for (const e of EMBLEMAS) {
    const em = p.ganhosEm[e.id];
    if (em !== undefined) lista.push({ id: `emblema:${e.id}:${em}`, tipo: 'emblema', titulo: `Você ganhou o emblema ${e.nome}`, em, emblema: e.id });
  }
  return lista.sort((a, b) => b.em - a.em);
}

const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
export function haQuanto(em: number, agora: number) {
  const horas = Math.floor((agora - em) / 3_600_000);
  if (horas < 1) return 'agora há pouco';
  if (horas < 24) return `há ${horas} h`;
  const local = new Date(em - 3 * 3_600_000);
  if (horas < 24 * 6) return `${SEMANA[local.getUTCDay()]}, ${local.getUTCHours()}h`;
  const dois = (n: number) => String(n).padStart(2, '0');
  return `${dois(local.getUTCDate())}/${dois(local.getUTCMonth() + 1)}`;
}

/** Tela 14. `bairro` é onde procurar, quando o emblema é de um bairro só. */
export const DICAS: Record<string, { como: string; bairro?: string }> = {
  gole: { como: 'Faça o seu primeiro check-in.' },
  bf: { como: 'Visite 5 cafés no Bom Fim.', bairro: 'Bom Fim' },
  cedo: { como: 'Faça um check-in antes das 8h.' },
  cb: { como: 'Visite 5 cafés na Cidade Baixa.', bairro: 'Cidade Baixa' },
  ce: { como: 'Visite 8 cafés no Centro Histórico.', bairro: 'Centro Histórico' },
  brique: { como: 'Faça um check-in num domingo, no Bom Fim ou na Farroupilha.' },
  volta: { como: 'Faça check-in em 8 bairros.' },
  vinte: { como: 'Visite 25 cafés diferentes.' },
};
