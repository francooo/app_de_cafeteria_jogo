import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { cores } from '../tema/tokens';
import { Icone, type NomeIcone } from './Icone';

type Props = { icone: NomeIcone; rotulo: string; aoTocar: () => void; tamanho?: number; estilo?: StyleProp<ViewStyle> };

export function BotaoRedondo({ icone, rotulo, aoTocar, tamanho = 24, estilo }: Props) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={rotulo} onPress={aoTocar} style={({ pressed }) => [s.base, estilo, pressed && s.tocado]}>
      <Icone nome={icone} tamanho={tamanho} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  base: { width: 48, height: 48, borderRadius: 24, backgroundColor: cores.creme, alignItems: 'center', justifyContent: 'center' },
  tocado: { transform: [{ scale: 0.93 }] },
});
