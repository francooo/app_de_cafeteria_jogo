import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const FATIA = Math.PI / 10;

/** Raios das telas 27 e 28: fatias de 9 graus saindo de um ponto a 38% da altura. */
export function FundoRaios({ fundo, raio }: { fundo: string; raio: string }) {
  const [{ l, a }, setMedida] = useState({ l: 0, a: 0 });
  const x = l / 2, y = a * 0.38, longe = l + a;
  const ponto = (g: number) => `${x + Math.sin(g) * longe} ${y - Math.cos(g) * longe}`;
  let d = '';
  for (let i = 0; i < 20; i++) d += `M${x} ${y}L${ponto(i * FATIA + FATIA / 2)}L${ponto((i + 1) * FATIA)}z`;
  return (
    <View
      style={[StyleSheet.absoluteFill, { backgroundColor: fundo }]} pointerEvents="none"
      onLayout={({ nativeEvent: { layout } }) => setMedida({ l: layout.width, a: layout.height })}
    >
      {l > 0 && <Svg width={l} height={a}><Path d={d} fill={raio} /></Svg>}
    </View>
  );
}
