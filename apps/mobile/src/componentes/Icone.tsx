import Svg, { Path } from 'react-native-svg';
import { cores } from '../tema/tokens';

/** Mesmos traços de design/icones/interface. */
const TRACOS = {
  voltar: 'M19 12H5M11 6l-6 6 6 6',
  certo: 'M5 12.500l4.500 4.500L19 7.500',
  busca: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  fechar: 'M6 6l12 12M18 6L6 18',
  mais: 'M12 5v14M5 12h14',
  menos: 'M5 12h14',
  setaDireita: 'M9 6l6 6-6 6',
  setaBaixo: 'M6 9l6 6 6-6',
  centralizar: 'M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 13.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3zM12 2.500V6M12 18v3.500M2.500 12H6M18 12h3.500',
  compartilhar: 'M17.500 7.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM6.500 14.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM17.500 21.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM8.700 10.800l6.600-4.400M8.700 13.200l6.600 4.400',
  casa: 'M4 11l8-7 8 7M6 9.500V20h12V9.500M10 20v-6h4v6',
  mapa: 'M9 4L3 6.500v14L9 18l6 2.500 6-2.500V4l-6 2.500zM9 4v14M15 6.500v14',
  digital: 'M5 9a7.500 7.500 0 0 1 14 0M4 13.500c.5-5.500 3.500-8 8-8M8 20c-1.500-3-1.500-8.500.5-10.500 2-2 5-2 6.800.3 1.200 1.800 1.200 4 .7 7.200M12 12c.5 3 .3 6-1 9.500M19.800 13c0 2.500-.3 4.500-1 6.500',
  sino: 'M6 17V11a6 6 0 0 1 12 0v6l1.500 2h-15zM10 21.500h4M12 5V3',
  ajustes: 'M4 7h9M18 7h2M4 17h2M11 17h9M15.500 9.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM8.500 19.500a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
  editar: 'M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19zM14 6.500l3.500 3.500',
  pessoa: 'M12 12a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zM4 21a8 7 0 0 1 16 0z',
  informacao: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5.500M12 7.500v.2',
  sair: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9.500',
  bussola: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.500 8.500l-2 5-5 2 2-5z',
  relogio: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3.500 2',
  semInternet: 'M7 18h10a4 4 0 0 0 .8-7.900A6 6 0 0 0 8.500 7.200M5.600 10.600A3.800 3.800 0 0 0 7 18M4 4l16 16',
  coroa: 'M4 18L3 7l5 4 4-6 4 6 5-4-1 11z',
  xicara: 'M4 10h13v4a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 11h1.500a2.700 2.700 0 0 1 0 5.400H16.500M8 7c-1.500-1.500 1.500-2.500 0-4M12.500 7c-1.500-1.500 1.500-2.500 0-4',
  bandeira: 'M6 21V4M6 5c5-2.500 7 2 13 0l-2 4.500 2 4.500c-6 2-8-2.500-13 0',
  emblema: 'M12 15.500a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13zM8 14.500L6.500 21.500l5.500-3 5.500 3L16 14.500M12 6l.9 1.900 2.100.3-1.500 1.500.4 2.100-1.900-1-1.900 1 .4-2.100L9 8.200l2.100-.3z',
  pino: 'M12 21.500s7-6.500 7-12a7 7 0 1 0-14 0c0 5.500 7 12 7 12zM12 12a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5z',
  cadeado: 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3',
} as const;

export type NomeIcone = keyof typeof TRACOS;

export function Icone({ nome, tamanho = 24, cor = cores.espresso }: { nome: NomeIcone; tamanho?: number; cor?: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={tamanho} height={tamanho} fill="none">
      <Path d={TRACOS[nome]} stroke={cor} strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** Pincelada embaixo de nomes próprios: design/icones/marca/risco.svg. */
export function Risco({ largura }: { largura: number }) {
  return (
    <Svg viewBox="0 0 120 14" width={largura} height={13} preserveAspectRatio="none">
      <Path d="M4 9C30 2 82 1 116 8" fill="none" stroke={cores.mostarda} strokeWidth={6} strokeLinecap="round" />
    </Svg>
  );
}

/** Marca do Google, nas cores oficiais. Não mudar cor nem proporção. */
export function LogoGoogle() {
  return (
    <Svg viewBox="0 0 48 48" width={20} height={20}>
      <Path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <Path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <Path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <Path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </Svg>
  );
}

/** design/icones/jogo/pino-cheio.svg. */
export function Pino({ tamanho = 22, cor = cores.madeira }: { tamanho?: number; cor?: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={tamanho} height={tamanho}>
      <Path d="M12 23s8-8 8-13.500a8 8 0 1 0-16 0C4 15 12 23 12 23zM12 13a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400z" fill={cor} fillRule="evenodd" />
    </Svg>
  );
}

/** design/icones/marca/xicara-avatar.svg. */
export function XicaraAvatar() {
  const traco = { fill: 'none', stroke: cores.latte } as const;
  return (
    <Svg viewBox="0 0 24 24" width={30} height={30}>
      <Path d="M4 10h12.500v4a6.250 6 0 0 1-12.500 0z" fill={cores.latte} />
      <Path d="M16.500 11h1.500a2.300 2.300 0 0 1 0 4.600h-2" strokeWidth={1.8} {...traco} />
      <Path d="M8.500 8c-1.500-2 1.500-3 0-5M12.500 8c-1.500-2 1.500-3 0-5" strokeWidth={1.5} strokeLinecap="round" {...traco} />
    </Svg>
  );
}

/** design/icones/marca/xicara-checkin.svg. */
export function XicaraCheckin({ cor }: { cor: string }) {
  return (
    <Svg viewBox="0 0 34 30" width={34} height={30}>
      <Path d="M3 9h20v7a10 9 0 0 1-20 0z" fill={cor} />
      <Path d="M23 11h2a4 4 0 0 1 0 8h-3" fill="none" stroke={cor} strokeWidth={3} />
      <Path d="M27 7l1-5M31 9l3-3" stroke={cores.mostarda} strokeWidth={3} strokeLinecap="round" />
    </Svg>
  );
}

/** design/icones/jogo/certo-redondo.svg. */
export function Certo({ tamanho = 28 }: { tamanho?: number }) {
  return (
    <Svg viewBox="0 0 28 28" width={tamanho} height={tamanho}>
      <Path d="M14 0a14 14 0 1 0 0 28 14 14 0 0 0 0-28z" fill={cores.chimarrao} />
      <Path d="M8 14.500l4.200 4.200L20.500 10" fill="none" stroke={cores.cremeClaro} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
