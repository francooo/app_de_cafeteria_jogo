import type { Cafe } from '../cafes/lista';
import type { Batalha } from '../progresso/regras';
import type { Confirmado, Guardada, Progresso } from '../checkin/regras';

export const BASE = process.env.EXPO_PUBLIC_API_URL ?? 'https://app-de-cafeteria-jogo.vercel.app';

export type Pessoa = {
  id: string; email: string; nome: string | null; time: string | null; avatar: string; xp: number; cadastroCompleto: boolean;
  /** Faltam na pessoa guardada por versões antigas do app. */
  avisaMissoes?: boolean; avisaBatalha?: boolean;
};
export type Mudancas = Partial<Pick<Pessoa, 'avatar' | 'avisaMissoes' | 'avisaBatalha'> & { nome: string; time: string }>;

export type MotivoProblema = 'fechou' | 'mudou' | 'dados_errados' | 'nao_e_cafe';

/** `status` 0 quer dizer que não houve resposta: sem internet ou demora demais. */
export class ErroApi extends Error {
  constructor(readonly status: number, readonly codigo: string) { super(`${status} ${codigo}`); }
}

async function chamar<T>(metodo: string, caminho: string, token: string | null, corpo?: object): Promise<T> {
  const controle = new AbortController();
  const prazo = setTimeout(() => controle.abort(), 15_000);
  try {
    const r = await fetch(BASE + caminho, {
      method: metodo,
      signal: controle.signal,
      headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(corpo && { 'Content-Type': 'application/json' }) },
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
    if (!r.ok) {
      const erro = (await r.json().catch(() => null)) as { erro?: string } | null;
      throw new ErroApi(r.status, erro?.erro ?? 'desconhecido');
    }
    return (r.status === 204 ? undefined : await r.json()) as T;
  } catch (e) {
    throw e instanceof ErroApi ? e : new ErroApi(0, 'sem_conexao');
  } finally {
    clearTimeout(prazo);
  }
}

export const api = {
  entrarComGoogle: (idToken: string) =>
    chamar<{ token: string; pessoa: Pessoa }>('POST', '/v1/auth/google', null, { idToken }),
  sair: (token: string) => chamar<void>('POST', '/v1/auth/sair', token),
  eu: (token: string) => chamar<{ pessoa: Pessoa }>('GET', '/v1/eu', token),
  mudar: (token: string, dados: Mudancas) =>
    chamar<{ pessoa: Pessoa }>('PATCH', '/v1/eu', token, dados),
  cafes: () => chamar<{ cafes: Cafe[] }>('GET', '/v1/cafes', null),
  progresso: (token: string) => chamar<Omit<Progresso, 'dia'>>('GET', '/v1/eu/progresso', token),
  batalha: (token: string) => chamar<Batalha>('GET', '/v1/batalha', token),
  apagarProgresso: (token: string) => chamar<{ pessoa: Pessoa }>('DELETE', '/v1/eu/progresso', token),
  excluirConta: (token: string) => chamar<void>('DELETE', '/v1/eu', token),
  checkin: (token: string, g: Guardada) => chamar<{ resultado: Confirmado; pessoa: Pessoa }>('POST', '/v1/checkins', token, {
    cafeId: g.cafe.id, chave: g.chave, latitude: g.latitude, longitude: g.longitude, precisao: g.precisao,
    haSegundos: Math.max(0, Math.round((Date.now() - g.em) / 1000)),
  }),
  avisarProblema: (token: string, cafeId: string, motivo: MotivoProblema) =>
    chamar<void>('POST', `/v1/cafes/${encodeURIComponent(cafeId)}/problemas`, token, { motivo }),
};
