import * as Local from 'expo-local-authentication';

/** `sem_tranca`: o celular ficou sem digital, rosto e senha de tela. */
export type Resposta = 'ok' | 'nao' | 'sem_tranca';

/** Tem leitor e alguma digital ou rosto cadastrado. */
export const biometriaDisponivel = async () => (await Local.hasHardwareAsync()) && (await Local.isEnrolledAsync());

/** Quem confere é o celular: o app só recebe a resposta. A senha de tela também serve. */
export async function pedirBiometria(mensagem: string): Promise<Resposta> {
  if ((await Local.getEnrolledLevelAsync()) === Local.SecurityLevel.NONE) return 'sem_tranca';
  const r = await Local.authenticateAsync({ promptMessage: mensagem, cancelLabel: 'Cancelar', disableDeviceFallback: false });
  return r.success ? 'ok' : 'nao';
}
