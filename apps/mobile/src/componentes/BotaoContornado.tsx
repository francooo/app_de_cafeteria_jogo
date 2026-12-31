import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { cores } from '../tema/tokens';

type Props = { texto: string; aoTocar: () => void; icone?: ReactNode; desativado?: boolean };

export function BotaoContornado({ texto, aoTocar, icone, desativado = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: desativado }}
      disabled={desativado}
      onPress={aoTocar}
      style={({ pressed }) => [s.base, pressed && s.tocado, desativado && s.apagado]}
    >
      {icone}
      <Text style={s.texto}>{texto}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  base: {
    minHeight: 52, borderRadius: 28, borderWidth: 2.5, borderColor: cores.madeira, backgroundColor: cores.creme,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 6,
  },
  tocado: { transform: [{ scale: 0.965 }] },
  apagado: { opacity: 0.5 },
  texto: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 16.5, lineHeight: 23, color: cores.espresso, flexShrink: 1 },
});
