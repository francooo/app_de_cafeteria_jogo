import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react';
import { useVisitas } from '../checkin/Visitas';
import { useSessao } from '../sessao/Sessao';
import { avisosDe } from './regras';

// Os lidos ficam só neste aparelho, por pessoa.
const chaveDe = (pessoa: string) => `bah.avisos.${pessoa}`;
let dono: string | null = null;
let lidos: ReadonlySet<string> = new Set();
const ouvintes = new Set<() => void>();
const mudar = (novos: ReadonlySet<string>) => {
  lidos = novos;
  ouvintes.forEach((f) => f());
};
const assinar = (f: () => void) => {
  ouvintes.add(f);
  return () => { ouvintes.delete(f); };
};
async function carregar(pessoa: string) {
  if (dono === pessoa) return;
  dono = pessoa;
  mudar(new Set());
  try {
    const salvo = JSON.parse((await AsyncStorage.getItem(chaveDe(pessoa))) ?? '[]') as string[];
    if (dono === pessoa) mudar(new Set([...salvo, ...lidos]));
  } catch { /* ilegível: tudo volta a não lido */ }
}
export const esquecerAvisos = (pessoa: string) => AsyncStorage.removeItem(chaveDe(pessoa)).catch(() => {});

export function useAvisos() {
  const { eu } = useSessao();
  const { progresso, batalha, hoje } = useVisitas();
  const jaLidos = useSyncExternalStore(assinar, () => lidos, () => lidos);
  const pessoa = eu?.id;
  useEffect(() => { if (pessoa) void carregar(pessoa); }, [pessoa]);

  const prefereMissoes = eu?.avisaMissoes !== false, prefereBatalha = eu?.avisaBatalha !== false;
  const avisos = useMemo(
    () => avisosDe(progresso, batalha, { missoes: prefereMissoes, batalha: prefereBatalha }, hoje)
      .map((a) => ({ ...a, lido: jaLidos.has(a.id) })),
    [progresso, batalha, prefereMissoes, prefereBatalha, hoje, jaLidos],
  );
  const marcar = useCallback((ids: string[]) => {
    if (!pessoa) return;
    // Só guarda os que ainda aparecem, para a lista não crescer para sempre.
    const novos = [...avisos.filter((a) => a.lido).map((a) => a.id), ...ids];
    mudar(new Set(novos));
    void AsyncStorage.setItem(chaveDe(pessoa), JSON.stringify(novos)).catch(() => {});
  }, [pessoa, avisos]);
  return { avisos, novos: avisos.some((a) => !a.lido), marcar };
}
