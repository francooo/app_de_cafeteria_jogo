import { montarFalha, type Falha } from '@bah/regras';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { BASE, ErroApi } from '../sessao/api';

const CHAVE = 'bah.falhas';
const MAXIMO = 20;
/** O mesmo erro em laço não pode encher a fila. */
const REPETICOES = 3;

let tela = '';
export const marcarTela = (nova: string) => { tela = nova; };

const vistas = new Map<string, number>();
let vez: Promise<unknown> = Promise.resolve();
/** Uma operação na fila por vez. */
function emOrdem<T>(fazer: () => Promise<T>): Promise<T | undefined> {
  const esta = vez.then(fazer).catch(() => undefined);
  vez = esta;
  return esta;
}
const ler = async () => JSON.parse((await AsyncStorage.getItem(CHAVE)) ?? '[]') as Falha[];

/** Guarda a falha no aparelho. Nunca lança. */
export function guardarFalha(erro: unknown): Promise<unknown> {
  // Ficar sem internet não é defeito do app.
  if (erro instanceof ErroApi) return Promise.resolve();
  const e = erro instanceof Error ? erro : new Error(String(erro));
  const falha = montarFalha('app', {
    versao: Constants.expoConfig?.version, sistema: `${Platform.OS} ${Platform.Version ?? ''}`, tela, mensagem: e.message, pilha: e.stack,
  });
  const vezes = (vistas.get(falha.mensagem) ?? 0) + 1;
  vistas.set(falha.mensagem, vezes);
  if (vezes > REPETICOES) return Promise.resolve();
  return emOrdem(async () => {
    const fila = await ler().catch(() => []);
    if (fila.length < MAXIMO) await AsyncStorage.setItem(CHAVE, JSON.stringify([...fila, falha]));
  });
}

/** Envia o que estiver guardado. Sem resposta, tudo fica para a próxima abertura. */
export const enviarFalhas = () => emOrdem(async () => {
  const fila = await ler();
  if (!fila.length) return;
  const controle = new AbortController();
  const prazo = setTimeout(() => controle.abort(), 10_000);
  try {
    const r = await fetch(`${BASE}/v1/falhas`, {
      method: 'POST', signal: controle.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ falhas: fila }),
    });
    if (r.ok || r.status === 400) await AsyncStorage.removeItem(CHAVE);
  } finally {
    clearTimeout(prazo);
  }
});

export const registrarFalha = (erro: unknown) => void guardarFalha(erro).then(enviarFalhas);

type Tratador = (erro: unknown, fatal?: boolean) => void;
type Ambiente = {
  ErrorUtils?: { getGlobalHandler: () => Tratador; setGlobalHandler: (t: Tratador) => void };
  HermesInternal?: { enablePromiseRejectionTracker?: (o: { allRejections: boolean; onUnhandled: (id: number, erro: unknown) => void }) => void };
};

/** Chamar uma vez, ao abrir o app. */
export function vigiarFalhas() {
  const { ErrorUtils, HermesInternal } = globalThis as Ambiente;
  if (ErrorUtils) {
    const anterior = ErrorUtils.getGlobalHandler();
    ErrorUtils.setGlobalHandler((erro, fatal) => {
      // O tratador original fecha o app: antes, espera gravar, por no máximo um segundo.
      const seguir = () => anterior(erro, fatal);
      if (!fatal) { registrarFalha(erro); seguir(); return; }
      void Promise.race([guardarFalha(erro), new Promise((ok) => setTimeout(ok, 1000))]).then(seguir);
    });
  }
  // No desenvolvimento, o próprio React Native já avisa.
  if (!__DEV__) HermesInternal?.enablePromiseRejectionTracker?.({ allRejections: true, onUnhandled: (_id, erro) => registrarFalha(erro) });
  void enviarFalhas();
}
