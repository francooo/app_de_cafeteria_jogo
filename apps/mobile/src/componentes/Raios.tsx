import Svg, { Path } from 'react-native-svg';

/** Traço da marca. Mesmo desenho de design/icones/marca/raios.svg. */
export function Raios({ largura = 34, cor = '#F2A900' }: { largura?: number; cor?: string }) {
  return (
    <Svg viewBox="0 0 34 40" width={largura} height={(largura * 40) / 34}>
      <Path fill={cor} d="M5 15C5 11 8 4 11 3s4 2 3 5-4 8-6 9-3 0-3-2zM10 23c0-2 9-9 13-10s6 2 4 5-11 7-14 7-3-1-3-2zM11 32c0-2 4-3 9-2s9 3 8 6-5 3-9 1-8-3-8-5z" />
    </Svg>
  );
}
