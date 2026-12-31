import AsyncStorage from '@react-native-async-storage/async-storage';
import { momentoLocal, semanaDe } from '@bah/regras';
import { useNetworkState } from 'expo-network';
import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import type { Cafe } from '../cafes/lista';
import { esquecerAvisos } from '../progresso/useAvisos';
import type { Batalha } from '../progresso/regras';
import { ErroApi } from '../sessao/api';
import { useSessao } from '../sessao/Sessao';
import { VAZIO, comVisita, liderDe, novaChave, textoDaRecusa, type Confirmado, type Guardada, type Leitura, type Progresso } from './regras';

const FILA = 'bah.visitas';
const PROGRESSO = 'bah.progresso';
const BATALHA = 'bah.batalha';
const TENTAR_DE_NOVO = 60_000;

export type Desfecho =
  | { tipo: 'confirmada'; cafeId: string; resultado: Confirmado }
  | { tipo: 'recusada'; cafeId: string; texto: string }
  | { tipo: 'guardada'; semInternet: boolean; em: number };

type Visitas = {
  progresso: Progresso;
  visitados: ReadonlySet<string>;
  /** Só a desta semana. Nula até a API responder a primeira vez. */
  batalha: Batalha | null;
  /** Busca progresso e batalha. Devolve false se algum não veio. */
  atualizar: () => Promise<boolean>;
  apagarProgresso: () => Promise<void>;
  excluirConta: () => Promise<void>;
  /** Dia de hoje em Porto Alegre. */
  hoje: string;
  lider: string | null;
  semInternet: boolean;
  /** Visitas desta pessoa esperando envio. */
  guardadas: readonly Guardada[];
  /** Respostas de visitas enviadas sozinhas, que a pessoa ainda não viu. */
  respostas: readonly Desfecho[];
  verResposta: () => void;
  registrar: (cafe: Cafe, l: Leitura) => Promise<Desfecho>;
  enviar: () => Promise<void>;
};

const Contexto = createContext<Visitas | null>(null);

export function useVisitas(): Visitas {
  const v = use(Contexto);
  if (!v) throw new Error('useVisitas fora de ProvedorVisitas');
  return v;
}

const lerJson = async <T,>(chave: string): Promise<T | null> => {
  try {
    return JSON.parse((await AsyncStorage.getItem(chave)) ?? 'null') as T | null;
  } catch {
    return null;
  }
};

export function ProvedorVisitas({ children }: { children: ReactNode }) {
  const { eu, enviarCheckin, lerProgresso, lerBatalha, apagarProgresso: apagarNaApi, excluirConta: excluirNaApi } = useSessao();
  const pessoaId = eu?.id ?? null;
  const [progresso, setProgresso] = useState(VAZIO);
  const [batalha, setBatalha] = useState<Batalha | null>(null);
  const [fila, setFila] = useState<readonly Guardada[]>([]);
  const [respostas, setRespostas] = useState<readonly Desfecho[]>([]);
  const [hoje, setHoje] = useState(() => momentoLocal(new Date()).dia);
  const rede = useNetworkState();
  const semInternet = rede.isConnected === false || rede.isInternetReachable === false;

  // A fila em uso. O estado é a cópia para a tela; o aparelho guarda a outra.
  const filaAtual = useRef<readonly Guardada[]>([]);
  const filaLida = useRef<Promise<void> | null>(null);
  const pessoaAtual = useRef(pessoaId);
  useEffect(() => { pessoaAtual.current = pessoaId; });

  const mudarFila = useCallback(async (nova: readonly Guardada[]) => {
    filaAtual.current = nova;
    setFila(nova);
    await AsyncStorage.setItem(FILA, JSON.stringify(nova));
  }, []);
  const carregarFila = useCallback(() => (filaLida.current ??= (async () => {
    const salva = await lerJson<Guardada[]>(FILA);
    if (Array.isArray(salva)) {
      filaAtual.current = salva;
      setFila(salva);
    }
  })()), []);

  const mudarProgresso = useCallback((dono: string, mudar: (p: Progresso) => Progresso) => {
    if (pessoaAtual.current !== dono) return;
    setProgresso((antes) => {
      const novo = mudar(antes);
      void AsyncStorage.setItem(PROGRESSO, JSON.stringify({ dono, progresso: novo })).catch(() => {});
      return novo;
    });
  }, []);
  const atualizar = useCallback(async () => {
    const dono = pessoaAtual.current;
    if (!dono) return false;
    const { dia } = momentoLocal(new Date());
    setHoje(dia);
    // Sem resposta, fica com o que tem.
    const [novo, placar] = await Promise.allSettled([lerProgresso(), lerBatalha()]);
    if (novo.status === 'fulfilled') mudarProgresso(dono, () => ({ ...VAZIO, ...novo.value, dia }));
    if (placar.status === 'fulfilled' && pessoaAtual.current === dono) {
      setBatalha(placar.value);
      void AsyncStorage.setItem(BATALHA, JSON.stringify(placar.value)).catch(() => {});
    }
    return novo.status === 'fulfilled' && placar.status === 'fulfilled';
  }, [lerProgresso, lerBatalha, mudarProgresso]);

  const apagarProgresso = useCallback(async () => {
    const dono = pessoaAtual.current;
    if (!dono) return;
    await apagarNaApi();
    // As visitas que esperavam envio também são progresso.
    await mudarFila(filaAtual.current.filter((g) => g.pessoaId !== dono)).catch(() => {});
    setRespostas([]);
    mudarProgresso(dono, (p) => ({ ...VAZIO, lider: p.lider, dia: p.dia }));
  }, [apagarNaApi, mudarFila, mudarProgresso]);
  const excluirConta = useCallback(async () => {
    const dono = pessoaAtual.current;
    if (!dono) return;
    await excluirNaApi();
    await Promise.allSettled([
      mudarFila(filaAtual.current.filter((g) => g.pessoaId !== dono)), AsyncStorage.removeItem(PROGRESSO), esquecerAvisos(dono),
    ]);
  }, [excluirNaApi, mudarFila]);

  /** Quem espera na tela recebe a resposta direto; as outras viram aviso no mapa. */
  const esperando = useRef(new Map<string, Desfecho | null>());
  const enviando = useRef<Promise<boolean> | null>(null);

  /** Manda a fila em ordem e para na primeira que não tiver resposta. Devolve se faltou internet. */
  const enviarFila = useCallback((): Promise<boolean> => (enviando.current ??= (async () => {
    await carregarFila();
    const dono = pessoaAtual.current;
    let enviou = false;
    let faltouInternet = false;
    while (dono && pessoaAtual.current === dono) {
      const g = filaAtual.current.find((x) => x.pessoaId === dono);
      if (!g) break;
      let d: Desfecho;
      try {
        const resultado = await enviarCheckin(g);
        d = { tipo: 'confirmada', cafeId: g.cafe.id, resultado };
        mudarProgresso(dono, (p) => comVisita(p, g.cafe, momentoLocal(new Date(g.em)), resultado));
      } catch (e) {
        const texto = e instanceof ErroApi ? textoDaRecusa(e.codigo) : undefined;
        if (!texto) {
          faltouInternet = e instanceof ErroApi && e.status === 0;
          break;
        }
        d = { tipo: 'recusada', cafeId: g.cafe.id, texto };
      }
      enviou = true;
      await mudarFila(filaAtual.current.filter((x) => x.chave !== g.chave)).catch(() => {});
      if (esperando.current.has(g.chave)) esperando.current.set(g.chave, d);
      else setRespostas((r) => [...r, d]);
    }
    if (enviou) void atualizar();
    return faltouInternet;
  })().finally(() => { enviando.current = null; })), [carregarFila, enviarCheckin, mudarFila, mudarProgresso, atualizar]);

  const registrar = useCallback(async (cafe: Cafe, l: Leitura): Promise<Desfecho> => {
    const dono = pessoaAtual.current;
    if (!dono) return { tipo: 'recusada', cafeId: cafe.id, texto: 'Entre na sua conta para fazer check-in.' };
    await carregarFila();
    // Tentar de novo no mesmo dia reaproveita a visita que já está na fila.
    const { dia } = momentoLocal(new Date());
    let g = filaAtual.current.find((x) => x.pessoaId === dono && x.cafe.id === cafe.id && momentoLocal(new Date(x.em)).dia === dia);
    const nova = !g;
    g ??= {
      pessoaId: dono, chave: novaChave(), em: Date.now(), latitude: l.latitude, longitude: l.longitude, precisao: l.precisao,
      cafe: { id: cafe.id, bairro: cafe.bairro, latitude: cafe.latitude, longitude: cafe.longitude },
    };
    esperando.current.set(g.chave, null);
    try {
      // Guarda antes de enviar: se o app fechar no meio, a visita não se perde.
      if (nova) await mudarFila([...filaAtual.current, g]).catch(() => {});
      let faltou = await enviarFila();
      // Pode ter pegado carona num envio que começou antes desta visita.
      if (!esperando.current.get(g.chave) && !faltou) faltou = await enviarFila();
      return esperando.current.get(g.chave) ?? { tipo: 'guardada', semInternet: faltou, em: g.em };
    } finally {
      esperando.current.delete(g.chave);
    }
  }, [carregarFila, mudarFila, enviarFila]);

  // Troca de pessoa: mostra o que está no aparelho e confere com a API.
  useEffect(() => {
    setProgresso(VAZIO);
    setRespostas([]);
    if (!pessoaId) return;
    let valendo = true;
    void (async () => {
      const salvo = await lerJson<{ dono: string; progresso: Progresso }>(PROGRESSO);
      if (valendo && salvo?.dono === pessoaId) setProgresso((p) => (p === VAZIO ? { ...VAZIO, ...salvo.progresso } : p));
      const placar = await lerJson<Batalha>(BATALHA);
      if (valendo && placar) setBatalha((b) => b ?? placar);
      if (!valendo) return;
      await enviarFila();
      if (valendo) await atualizar();
    })();
    return () => { valendo = false; };
  }, [pessoaId, enviarFila, atualizar]);

  const guardadas = useMemo(() => fila.filter((g) => g.pessoaId === pessoaId), [fila, pessoaId]);
  const temFila = guardadas.length > 0;
  // Envia sozinho: quando a internet volta, quando o app volta à frente e, por garantia, a cada minuto.
  useEffect(() => {
    if (!temFila) return;
    void enviarFila();
    const relogio = setInterval(() => void enviarFila(), TENTAR_DE_NOVO);
    return () => clearInterval(relogio);
  }, [temFila, semInternet, enviarFila]);
  useEffect(() => {
    const app = AppState.addEventListener('change', (estado) => {
      if (estado === 'active') void enviarFila().then(() => atualizar());
    });
    return () => app.remove();
  }, [enviarFila, atualizar]);

  const visitados = useMemo(() => new Set(progresso.visitas.map((v) => v.cafeId)), [progresso.visitas]);
  const enviar = useCallback(async () => { await enviarFila(); }, [enviarFila]);
  const verResposta = useCallback(() => setRespostas((r) => r.slice(1)), []);
  const daSemana = batalha?.semana === semanaDe(hoje) ? batalha : null;
  const valor = useMemo<Visitas>(() => ({
    batalha: daSemana, atualizar, apagarProgresso, excluirConta, progresso, visitados, hoje, lider: liderDe(progresso, hoje), semInternet, guardadas, respostas, verResposta, registrar, enviar,
  }), [daSemana, atualizar, apagarProgresso, excluirConta, progresso, visitados, hoje, semInternet, guardadas, respostas, verResposta, registrar, enviar]);
  return <Contexto value={valor}>{children}</Contexto>;
}
