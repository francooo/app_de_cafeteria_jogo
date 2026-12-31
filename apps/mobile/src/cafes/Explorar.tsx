import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import embutidos from '../dados/cafeterias.json';
import { api } from '../sessao/api';
import type { Cafe } from './lista';

const GUARDADOS = 'bah.cafes';

type Explorar = {
  cafes: Cafe[];
  /** Vazio até o check-in existir (Fase 5). */
  visitados: ReadonlySet<string>;
  /** Filtro valendo no mapa e na lista. Nulo é Porto Alegre toda. */
  bairro: string | null;
  setBairro: (bairro: string | null) => void;
  selecionado: string | null;
  setSelecionado: (id: string | null) => void;
  /** Muda a cada "Ver no mapa", para a câmera voltar ao café mesmo se ele já estava selecionado. */
  pedido: number;
  mostrarNoMapa: (id: string) => void;
};

const Contexto = createContext<Explorar | null>(null);
const NENHUM: ReadonlySet<string> = new Set();

export function useExplorar(): Explorar {
  const e = use(Contexto);
  if (!e) throw new Error('useExplorar fora de ProvedorExplorar');
  return e;
}

/** Os cafés vêm dentro do app, para funcionar sem internet desde a primeira vez, e se atualizam em silêncio. */
export function ProvedorExplorar({ pessoa, children }: { pessoa: string | null; children: ReactNode }) {
  const [cafes, setCafes] = useState(embutidos as Cafe[]);
  const [bairro, setBairro] = useState<string | null>(null);
  const [selecionado, setSelecionado] = useState<string | null>(null);
  const [pedido, setPedido] = useState(0);

  useEffect(() => {
    void (async () => {
      let atual = JSON.stringify(embutidos);
      const usar = (texto: string) => {
        const lista = JSON.parse(texto) as Cafe[];
        if (texto === atual || !Array.isArray(lista) || lista.length === 0) return false;
        atual = texto;
        setCafes(lista);
        return true;
      };
      try {
        const salvo = await AsyncStorage.getItem(GUARDADOS);
        if (salvo) usar(salvo);
      } catch { /* cópia ilegível: fica com os que vieram no app */ }
      try {
        const novo = JSON.stringify((await api.cafes()).cafes);
        if (usar(novo)) await AsyncStorage.setItem(GUARDADOS, novo);
      } catch { /* sem internet: fica com o que tem */ }
    })();
  }, []);

  // Outra conta neste aparelho recomeça sem filtro nem seleção.
  useEffect(() => {
    setBairro(null);
    setSelecionado(null);
  }, [pessoa]);

  const mostrarNoMapa = useCallback((id: string) => {
    setBairro(null);
    setSelecionado(id);
    setPedido((n) => n + 1);
  }, []);
  const mudarBairro = useCallback((b: string | null) => {
    setSelecionado(null);
    setBairro(b);
  }, []);

  const valor = useMemo<Explorar>(
    () => ({ cafes, visitados: NENHUM, bairro, setBairro: mudarBairro, selecionado, setSelecionado, pedido, mostrarNoMapa }),
    [cafes, bairro, mudarBairro, selecionado, pedido, mostrarNoMapa],
  );
  return <Contexto value={valor}>{children}</Contexto>;
}
