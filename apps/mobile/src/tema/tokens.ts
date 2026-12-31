// Bah, Café! — tokens para React Native, Expo ou web em TypeScript
export const cores = {
  espresso: '#3b2416',
  latte: '#faebdc',
  creme: '#fdf3e8',
  bege: '#f5dfc6',
  begeForte: '#f1d9b8',
  trilho: '#e3cdb2',
  contorno: '#a98058',
  mostarda: '#f2b705',
  mostardaFunda: '#d99a00',
  manteiga: '#fbe3a6',
  guaiba: '#2e6f95',
  guaibaFundo: '#235673',
  chimarrao: '#4f7a3a',
  coral: '#d9483b',
  coralBotao: '#cc4034',
  coralFundo: '#a32e23',
  coralClaro: '#f9d6c9',
  foraFiltro: '#c4a98a',
  cremeClaro: '#fff8ec',
  madeira: '#7a4a2b',
  divisoria: '#e3c7a3',
  pinoVisitar: '#4a2413',
  pinoVisitado: '#e0a100',
  agua: '#3a83a8',
  textoDica: '#7a5c46',
} as const;

export const espacos = {
  esp1: 4,
  esp2: 8,
  esp3: 10,
  esp4: 14,
  topoSeguro: 44,
  alvo: 48,
  barraNav: 96,
} as const;

export const raios = {
  raioFoto: 16,
  raioMissao: 20,
  raioCartao: 22,
  raioFolha: 30,
} as const;

export const textos = {
  tela: { fontFamily: 'DynaPuff_700Bold', fontSize: 44, lineHeight: 46 },
  cafe: { fontFamily: 'DynaPuff_700Bold', fontSize: 33, lineHeight: 36 },
  botao: { fontFamily: 'DynaPuff_700Bold', fontSize: 22, lineHeight: 28 },
  cartao: { fontFamily: 'DynaPuff_700Bold', fontSize: 18, lineHeight: 23 },
  nome: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 17, lineHeight: 21 },
  xp: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 14, lineHeight: 19 },
  corpo: { fontFamily: 'Nunito_600SemiBold', fontSize: 16, lineHeight: 23 },
  apoio: { fontFamily: 'Nunito_600SemiBold', fontSize: 14, lineHeight: 19 },
  aba: { fontFamily: 'Nunito_700Bold', fontSize: 12.5, lineHeight: 16 },
} as const;
