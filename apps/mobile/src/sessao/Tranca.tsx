import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { biometriaDisponivel, pedirBiometria, type Resposta } from './biometria';
import { cofre } from './cofre';
import { useSessao } from './Sessao';
import { ficouFora } from './tempoFora';

/** Guarda o id de quem ligou: outra conta no mesmo aparelho não herda a escolha. */
const CHAVE = 'bah.biometria';

type Tranca = {
  /** Falso enquanto lê a escolha do cofre. */
  pronta: boolean;
  ligada: boolean;
  /** `inicio`: o app acabou de abrir. `volta`: ficou um tempo fora, com telas abertas por baixo. */
  trancado: 'inicio' | 'volta' | null;
  destrancar: () => Promise<Resposta>;
  ligar: () => Promise<Resposta>;
  desligar: () => Promise<void>;
};
const Contexto = createContext<Tranca | null>(null);
export function useTranca(): Tranca {
  const t = use(Contexto);
  if (!t) throw new Error('useTranca fora de ProvedorTranca');
  return t;
}

export function ProvedorTranca({ children }: { children: ReactNode }) {
  const { carregando, eu } = useSessao();
  const [dono, setDono] = useState<string | null | undefined>(undefined);
  const [aberto, setAberto] = useState(false);
  const [voltou, setVoltou] = useState(false);

  useEffect(() => {
    // Cofre ilegível: a sessão, que mora no mesmo cofre, também cai e pede o Google.
    void cofre.ler(CHAVE).catch(() => null).then(setDono);
  }, []);

  const pronta = !carregando && dono !== undefined;
  const ligada = eu !== null && dono === eu.id;
  // Sem tranca, ou depois de entrar com o Google, o app já está aberto.
  useEffect(() => {
    if (!pronta || ligada) return;
    setAberto(true);
    setVoltou(false);
  }, [pronta, ligada]);

  const saiuEm = useRef<number | null>(null);
  useEffect(() => {
    if (!ligada) return;
    const app = AppState.addEventListener('change', (estado) => {
      if (estado === 'background') saiuEm.current = Date.now();
      else if (estado === 'active') {
        if (ficouFora(saiuEm.current, Date.now())) setVoltou(true);
        saiuEm.current = null;
      }
    });
    return () => app.remove();
  }, [ligada]);

  const destrancar = useCallback(async () => {
    const r = await pedirBiometria('Entrar no Bah, Café!').catch((): Resposta => 'nao');
    if (r === 'ok') {
      setAberto(true);
      setVoltou(false);
    }
    return r;
  }, []);
  const id = eu?.id;
  const ligar = useCallback(async () => {
    const r = await pedirBiometria('Ligar a entrada com biometria');
    if (r === 'ok' && id) {
      await cofre.gravar(CHAVE, id);
      setDono(id);
    }
    return r;
  }, [id]);
  const desligar = useCallback(async () => {
    await cofre.apagar(CHAVE);
    setDono(null);
  }, []);

  const valor = useMemo<Tranca>(() => ({
    pronta, ligada, trancado: !ligada ? null : !aberto ? 'inicio' : voltou ? 'volta' : null, destrancar, ligar, desligar,
  }), [pronta, ligada, aberto, voltou, destrancar, ligar, desligar]);
  return <Contexto value={valor}>{children}</Contexto>;
}

export { biometriaDisponivel };
