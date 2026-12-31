import { Pressable, StyleSheet, Text } from 'react-native';
import { cores } from '../tema/tokens';

export function BotaoTexto({ texto, aoTocar, cor }: { texto: string; aoTocar: () => void; cor?: string }) {
  return (
    <Pressable accessibilityRole="button" onPress={aoTocar} style={({ pressed }) => [s.base, pressed && s.tocado]}>
      <Text style={[s.texto, cor !== undefined && { color: cor }]}>{texto}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  base: { minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  tocado: { transform: [{ scale: 0.965 }] },
  texto: { fontFamily: 'Nunito_800ExtraBold', fontSize: 16, lineHeight: 23, color: cores.guaibaFundo, textDecorationLine: 'underline' },
});
