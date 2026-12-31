import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ErroApi, api, type MotivoProblema, type Pessoa } from './api';
import { cofre } from './cofre';
import { esquecerContaGoogle, pedirContaGoogle } from './google';

const TOKEN = 'bah.token';
const PESSOA = 'bah.pessoa';

type Sessao = {
  carregando: boolean;
  eu: Pessoa | null;
  /** Devolve false se a pessoa desistiu. */
  entrarComGoogle: () => Promise<boolean>;
  mudar: (dados: { nome?: string; time?: string }) => Promise<void>;
  avisarProblema: (cafeId: string, motivo: MotivoProblema) => Promise<void>;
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
  const comToken = useCallback(async (pedido: (token: string) => Promise<void>) => {
    if (!token) return;
    try {
      await pedido(token);
    } catch (e) {
      if (e instanceof ErroApi && e.status === 401) await limpar();
      throw e;
    }
  }, [token, limpar]);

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
    sair: async () => {
      const antigo = token;
      await limpar();
      // Melhor esforço: sem internet, a sessão no servidor vence sozinha.
      await Promise.allSettled([antigo ? api.sair(antigo) : null, esquecerContaGoogle()]);
    },
  }), [carregando, eu, token, guardar, limpar, comToken]);

  return <Contexto value={valor}>{children}</Contexto>;
}
