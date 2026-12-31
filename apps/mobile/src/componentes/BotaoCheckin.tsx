import { Pressable, StyleSheet, Text } from 'react-native';
import { cores, textos } from '../tema/tokens';
import { XicaraCheckin } from './Icone';

/** O coral deste botão é exclusivo do check-in. */
export function BotaoCheckin({ texto, desativado = false, aoTocar }: { texto: string; desativado?: boolean; aoTocar: () => void }) {
  const cor = desativado ? '#5b4030' : cores.cremeClaro;
  return (
    <Pressable
      accessibilityRole="button" accessibilityState={{ disabled: desativado }} disabled={desativado} onPress={aoTocar}
      style={({ pressed }) => [s.base, desativado ? s.apagado : s.ativo, pressed && s.tocado]}
    >
      <XicaraCheckin cor={cor} />
      <Text style={[s.texto, { color: cor }]} maxFontSizeMultiplier={1.4}>{texto}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  base: { minHeight: 62, borderRadius: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, paddingHorizontal: 12, paddingVertical: 8 },
  ativo: { backgroundColor: cores.coralBotao, boxShadow: `inset 0 -5px 0 ${cores.coralFundo}` },
  apagado: { backgroundColor: '#e8d2b8' },
  tocado: { transform: [{ scale: 0.965 }] },
  texto: { ...textos.botao, flexShrink: 1, textAlign: 'center' },
});
