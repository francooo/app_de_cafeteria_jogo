import type { Resposta } from './biometria';

// Só para conferir as telas: o navegador de teste escolhe a resposta.
const combinada = () => localStorage.getItem('bah.teste.biometria') as Resposta | null;
export const biometriaDisponivel = async () => combinada() !== null;
export const pedirBiometria = async (_mensagem: string): Promise<Resposta> => combinada() ?? 'sem_tranca';
