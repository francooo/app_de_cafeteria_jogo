import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Confirmado, Guardada, Progresso } from '../checkin/regras';
import type { Batalha } from '../progresso/regras';
import { ErroApi, api, type MotivoProblema, type Mudancas, type Pessoa } from './api';
import { cofre } from './cofre';
import { esquecerContaGoogle, pedirContaGoogle } from './google';

const TOKEN = 'bah.token';
const PESSOA = 'bah.pessoa';

type Sessao = {
  carregando: boolean;
  eu: Pessoa | null;
  /** Devolve false se a pessoa desistiu. */
  entrarComGoogle: () => Promise<boolean>;
  mudar: (dados: Mudancas) => Promise<void>;
  avisarProblema: (cafeId: string, motivo: MotivoProblema) => Promise<void>;
  enviarCheckin: (g: Guardada) => Promise<Confirmado>;
  lerProgresso: () => Promise<Omit<Progresso, 'dia'>>;
  lerBatalha: () => Promise<Batalha>;
  /** Use a versão de useVisitas, que também limpa o que está no aparelho. */
  apagarProgresso: () => Promise<void>;
  excluirConta: () => Promise<void>;
  sair: () => Promise<void>;
};

const Contexto = createContext<Sessao | null>(null);

export function useSessao(): Sessao {
  const s = use(Contexto);
  if (!s) throw new Error('useSessao fora de ProvedorSessao');
  return s;
}

export function ProvedorSessao({ children }: { children: ReactNode }) {
  const [carregando, setCarregando] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [eu, setEu] = useState<Pessoa | null>(null);

  /** Resposta que chega depois de sair da conta não pode trazer a sessão de volta. */
  const tokenAtual = useRef(token);
  useEffect(() => { tokenAtual.current = token; }, [token]);

  const guardar = useCallback(async (novo: string, pessoa: Pessoa) => {
    await Promise.all([cofre.gravar(TOKEN, novo), cofre.gravar(PESSOA, JSON.stringify(pessoa))]);
    setToken(novo);
    setEu(pessoa);
  }, []);
  const limpar = useCallback(async () => {
    setToken(null);
    setEu(null);
    await Promise.all([cofre.apagar(TOKEN), cofre.apagar(PESSOA)]);
  }, []);

  // Abre com o que está no aparelho, para funcionar sem internet, e confere com a API em seguida.
  useEffect(() => {
    void (async () => {
      let salvo: string | null = null;
      try {
        const [t, p] = await Promise.all([cofre.ler(TOKEN), cofre.ler(PESSOA)]);
        if (t && p) {
          salvo = t;
          setToken(t);
          setEu(JSON.parse(p) as Pessoa);
        }
      } catch {
        salvo = null; // cofre ilegível: volta ao login
      }
      setCarregando(false);
      if (!salvo) return;
      try {
        await guardar(salvo, (await api.eu(salvo)).pessoa);
      } catch (e) {
        if (e instanceof ErroApi && e.status === 401) await limpar();
      }
    })();
  }, [guardar, limpar]);

  /** Se a API recusar a sessão, volta ao login. */
  const comToken = useCallback(async <T,>(pedido: (token: string) => Promise<T>): Promise<T> => {
    if (!token) throw new ErroApi(401, 'sem_sessao');
    try {
      return await pedido(token);
    } catch (e) {
      if (e instanceof ErroApi && e.status === 401) await limpar();
      throw e;
    }
  }, [token, limpar]);

  // Fora do useMemo: a fila de visitas depende destas duas e não pode recomeçar a cada mudança de XP.
  const enviarCheckin = useCallback((g: Guardada) => comToken(async (t) => {
    const r = await api.checkin(t, g);
    // Se o cofre falhar, a visita já valeu: o XP volta certo na próxima abertura.
    if (tokenAtual.current === t) await guardar(t, r.pessoa).catch(() => {});
    return r.resultado;
  }), [comToken, guardar]);
  const lerProgresso = useCallback(() => comToken(api.progresso), [comToken]);
  const lerBatalha = useCallback(() => comToken(api.batalha), [comToken]);
  const apagarProgresso = useCallback(
    () => comToken(async (t) => guardar(t, (await api.apagarProgresso(t)).pessoa)), [comToken, guardar],
  );
  const excluirConta = useCallback(async () => {
    await comToken(api.excluirConta);
    await limpar();
    await esquecerContaGoogle().catch(() => {});
  }, [comToken, limpar]);

  const valor = useMemo<Sessao>(() => ({
    carregando,
    eu,
    entrarComGoogle: async () => {
      const idToken = await pedirContaGoogle();
      if (!idToken) return false;
      const r = await api.entrarComGoogle(idToken);
      await guardar(r.token, r.pessoa);
      return true;
    },
    mudar: (dados) => comToken(async (t) => guardar(t, (await api.mudar(t, dados)).pessoa)),
    avisarProblema: (cafeId, motivo) => comToken((t) => api.avisarProblema(t, cafeId, motivo)),
    enviarCheckin,
    lerProgresso,
    lerBatalha,
    apagarProgresso,
    excluirConta,
    sair: async () => {
      const antigo = token;
      await limpar();
      // Melhor esforço: sem internet, a sessão no servidor vence sozinha.
      await Promise.allSettled([antigo ? api.sair(antigo) : null, esquecerContaGoogle()]);
    },
  }), [carregando, eu, token, guardar, limpar, comToken, enviarCheckin, lerProgresso, lerBatalha, apagarProgresso, excluirConta]);

  return <Contexto value={valor}>{children}</Contexto>;
}
