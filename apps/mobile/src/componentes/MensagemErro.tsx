import { StyleSheet, Text } from 'react-native';
import { cores } from '../tema/tokens';

/** Mesmo quadro da tela 20b. Anunciado pelo leitor de tela. */
export function MensagemErro({ texto }: { texto: string | null }) {
  if (!texto) return null;
  return <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={s.texto}>{texto}</Text>;
}

const s = StyleSheet.create({
  texto: {
    fontFamily: 'Nunito_700Bold', fontSize: 15, lineHeight: 21, color: cores.coralFundo,
    backgroundColor: cores.coralClaro, borderRadius: 16, overflow: 'hidden', paddingHorizontal: 14, paddingVertical: 10,
  },
});
