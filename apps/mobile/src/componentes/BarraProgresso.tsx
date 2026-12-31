import { StyleSheet, View } from 'react-native';
import { cores } from '../tema/tokens';

/** Sempre acompanhada do número em texto, que é o que o leitor de tela lê. */
export function BarraProgresso({ fracao, cor = cores.mostarda, altura = 13 }: { fracao: number; cor?: string; altura?: number }) {
  return (
    <View style={[s.trilho, { height: altura }]} accessible={false} importantForAccessibility="no-hide-descendants">
      <View style={[s.cheia, { backgroundColor: cor, width: `${Math.min(1, Math.max(0, fracao)) * 100}%` }]} />
    </View>
  );
}

const s = StyleSheet.create({
  trilho: { flex: 1, borderRadius: 9, backgroundColor: cores.trilho, overflow: 'hidden' },
  cheia: { height: '100%', borderRadius: 9 },
});
