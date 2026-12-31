import { MISSOES, chaveMissao, metrosEntre, semanaDe, type Resultado, type Visita } from '@bah/regras';
import type { Cafe } from '../cafes/lista';

/** O mesmo limite vale na API, que confere de novo. */
export const RAIO_METROS = 100;

export type Confirmado = Extract<Resultado, { ok: true }>;
export type Progresso = {
  visitas: Visita[]; missoesPagas: string[]; emblemas: string[]; ganhosEm: Record<string, number>; lider: string | null;
  /** Quando a API respondeu. O líder guardado só vale na mesma semana. */
  dia: string;
};
type Lugar = Pick<Cafe, 'id' | 'bairro' | 'latitude' | 'longitude'>;
/** Visita esperando envio. `em` é o relógio do aparelho, em milissegundos. */
export type Guardada = {
  pessoaId: string; cafe: Lugar; chave: string; em: number; latitude: number; longitude: number; precisao: number;
};
export type Leitura = { latitude: number; longitude: number; precisao: number; simulada: boolean };

export const VAZIO: Progresso = { visitas: [], missoesPagas: [], emblemas: [], ganhosEm: {}, lider: null, dia: '' };

export type Avaliacao = { tipo: 'perto' } | { tipo: 'simulada' } | { tipo: 'imprecisa' } | { tipo: 'longe'; metros: number };
export function avaliar(l: Leitura, cafe: Lugar): Avaliacao {
  if (l.simulada) return { tipo: 'simulada' };
  if (!(l.precisao <= RAIO_METROS)) return { tipo: 'imprecisa' };
  const metros = metrosEntre(l, cafe);
  return metros > RAIO_METROS ? { tipo: 'longe', metros } : { tipo: 'perto' };
}

/** Recusas definitivas: reenviar não mudaria a resposta. Qualquer outro erro mantém a visita guardada. */
const DEFINITIVAS = new Map(Object.entries({
  ja_fez_hoje: 'O check-in deste café já foi feito nesse dia.',
  visita_vencida: 'Passaram mais de 24 horas desde a visita, e ela não vale mais.',
  longe: 'A posição registrada ficou a mais de 100 m do café.',
  posicao_imprecisa: 'A posição registrada não tinha precisão suficiente.',
  cafe_nao_encontrado: 'Este café saiu da lista.',
  dados_invalidos: 'A visita guardada não pôde ser lida.',
}));
export const textoDaRecusa = (codigo: string) => DEFINITIVAS.get(codigo);

/** Mostra a visita na hora, sem esperar a API devolver o progresso inteiro. */
export function comVisita(p: Progresso, cafe: Lugar, momento: { dia: string; hora: number }, r: Confirmado): Progresso {
  if (p.visitas.some((v) => v.cafeId === cafe.id && v.dia === momento.dia)) return p;
  const { id: cafeId, bairro, latitude, longitude } = cafe;
  const novos = r.ganhos.flatMap((g) => (g.tipo === 'emblema' ? [g.id] : []));
  return {
    ...p,
    visitas: [...p.visitas, { cafeId, bairro, latitude, longitude, ...momento }],
    missoesPagas: [...p.missoesPagas, ...r.ganhos.flatMap((g) => (g.tipo === 'missao' ? [g.chave] : []))],
    emblemas: [...p.emblemas, ...novos],
    ganhosEm: { ...p.ganhosEm, ...Object.fromEntries(novos.map((id) => [id, Date.now()])) },
  };
}

export const liderDe = (p: Progresso, hoje: string) => (p.dia && semanaDe(p.dia) === semanaDe(hoje) ? p.lider : null);

/** Cartão da ficha: a missão que uma visita a este café ajuda a cumprir. */
export function missaoDaFicha(p: Progresso, cafeId: string, hoje: string) {
  const minhas = p.visitas.filter((v) => v.cafeId === cafeId);
  const m = MISSOES.find((x) => x.id === (minhas.length ? 'fiel' : 'novo'))!;
  if (p.missoesPagas.includes(chaveMissao(m, hoje))) return null;
  if (!minhas.length) return { nome: m.nome, texto: `Café novo pra você · +${m.xp} XP` };
  const naSemana = minhas.filter((v) => semanaDe(v.dia) === semanaDe(hoje));
  const segunda = naSemana.length > 0 && !naSemana.some((v) => v.dia === hoje);
  return { nome: m.nome, texto: `${segunda ? 'Segunda visita' : 'Dois dias na mesma semana'} · +${m.xp} XP` };
}

const SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const emDias = (dia: string) => Date.parse(`${dia}T00:00:00Z`) / 86_400_000;
export function quando({ dia, hora }: { dia: string; hora: number }, hoje: string) {
  const atras = emDias(hoje) - emDias(dia);
  const [ano, mes, d] = dia.split('-');
  const nome = atras === 0 ? 'Hoje' : atras === 1 ? 'Ontem' : atras > 1 && atras < 7 ? SEMANA[new Date(`${dia}T00:00:00Z`).getUTCDay()]
    : ano === hoje.slice(0, 4) ? `${d}/${mes}` : `${d}/${mes}/${ano}`;
  return `${nome} ${hora}h`;
}

export const milhar = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
export function textoLonge(metros: number) {
  if (metros < 999.5) return `${Math.max(RAIO_METROS + 1, Math.round(metros))} m`;
  return metros < 9_950 ? `${(metros / 1000).toFixed(1).replace('.', ',')} km` : `${milhar(Math.round(metros / 1000))} km`;
}

/** Só identifica o pedido dentro da conta; não precisa ser secreto. */
export const novaChave = () => 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16));

const COMO: Record<string, string> = {
  gole: 'Você fez o seu primeiro check-in.',
  bf: 'Você visitou 5 cafés no Bom Fim.',
  cedo: 'Você fez check-in antes das 8h.',
  cb: 'Você visitou 5 cafés na Cidade Baixa.',
  ce: 'Você visitou 8 cafés no Centro Histórico.',
  brique: 'Você tomou café num domingo, no Bom Fim ou na Farroupilha.',
  volta: 'Você fez check-in em 8 bairros.',
  vinte: 'Você visitou 25 cafés diferentes.',
};
export const comoGanhou = (emblema: string) => COMO[emblema] ?? '';
