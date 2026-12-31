import type { Time } from '../componentes/Flamulas';

export const EMBLEMA_GANHO: Record<string, number> = {
  gole: require('../../assets/emblemas/primeiro-gole-conquistado.webp'),
  bf: require('../../assets/emblemas/explorador-do-bom-fim-conquistado.webp'),
  cedo: require('../../assets/emblemas/madrugador-conquistado.webp'),
  cb: require('../../assets/emblemas/lenda-da-cidade-baixa-conquistado.webp'),
  ce: require('../../assets/emblemas/alma-do-centro-conquistado.webp'),
  brique: require('../../assets/emblemas/domingo-de-brique-conquistado.webp'),
  volta: require('../../assets/emblemas/volta-a-cidade-conquistado.webp'),
  vinte: require('../../assets/emblemas/cafezeiro-de-carteirinha-conquistado.webp'),
};
export const EMBLEMA_FECHADO: Record<string, number> = {
  gole: require('../../assets/emblemas/primeiro-gole-bloqueado.webp'),
  bf: require('../../assets/emblemas/explorador-do-bom-fim-bloqueado.webp'),
  cedo: require('../../assets/emblemas/madrugador-bloqueado.webp'),
  cb: require('../../assets/emblemas/lenda-da-cidade-baixa-bloqueado.webp'),
  ce: require('../../assets/emblemas/alma-do-centro-bloqueado.webp'),
  brique: require('../../assets/emblemas/domingo-de-brique-bloqueado.webp'),
  volta: require('../../assets/emblemas/volta-a-cidade-bloqueado.webp'),
  vinte: require('../../assets/emblemas/cafezeiro-de-carteirinha-bloqueado.webp'),
};
export const FOTO_MISSAO: Record<string, number> = {
  cedo: require('../../assets/missoes/expresso-matinal.webp'),
  novo: require('../../assets/missoes/explorador.webp'),
  rota: require('../../assets/missoes/rota-do-bairro.webp'),
  tres: require('../../assets/missoes/pe-na-estrada.webp'),
  fiel: require('../../assets/missoes/fregues-da-casa.webp'),
};
const mostarda = { imagem: require('../../assets/batalha/bandeira-mostarda.webp') as number, cor: '#f2b705' };
const coral = { imagem: require('../../assets/batalha/bandeira-coral.webp') as number, cor: '#d9483b' };
const azul = { imagem: require('../../assets/batalha/bandeira-azul.webp') as number, cor: '#2e6f95' };
const verde = { imagem: require('../../assets/batalha/bandeira-verde.webp') as number, cor: '#4f7a3a' };
export const BANDEIRAS: Record<Time, { imagem: number; cor: string }> = {
  'Bom Fim': mostarda, 'Cidade Baixa': coral, 'Centro Histórico': azul, 'Moinhos de Vento': verde,
  Auxiliadora: mostarda, 'Rio Branco': azul, 'Menino Deus': verde, 'São Geraldo': coral,
};
export const MEDALHA_LIDER: number = require('../../assets/batalha/medalha-lider.webp');
