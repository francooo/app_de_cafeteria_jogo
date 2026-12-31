import type { ReactNode } from 'react';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cores } from '../tema/tokens';
import { BotaoRedondo } from './BotaoRedondo';

/** Molde das telas abertas a partir do perfil: Voltar, título, conteúdo que rola e, se houver, botões no pé. */
export function TelaInterna({ titulo, direita, pe, children }: { titulo: string; direita?: ReactNode; pe?: ReactNode; children: ReactNode }) {
  const bordas = useSafeAreaInsets();
  const router = useRouter();
  return (
    <View style={[s.tela, { paddingTop: Math.max(bordas.top, 44) + 4 }]}>
      <View style={s.topo}>
        <BotaoRedondo icone="voltar" rotulo="Voltar" estilo={s.quadrado} aoTocar={() => (router.canGoBack() ? router.back() : router.replace('/mapa'))} />
        <Text style={s.titulo} accessibilityRole="header" maxFontSizeMultiplier={1.3}>{titulo}</Text>
        {direita}
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.conteudo, { paddingBottom: pe ? 16 : bordas.bottom + 24 }]}>{children}</ScrollView>
      {pe && <View style={[s.pe, { paddingBottom: bordas.bottom + 20 }]}>{pe}</View>}
    </View>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.latte },
  topo: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingBottom: 10 },
  quadrado: { borderRadius: 16, boxShadow: '0 4px 12px rgba(59,36,22,0.3)' },
  titulo: { flex: 1, fontFamily: 'DynaPuff_700Bold', fontSize: 27, lineHeight: 33, color: cores.espresso },
  conteudo: { paddingHorizontal: 16, paddingTop: 6, gap: 12, width: '100%', maxWidth: 560, alignSelf: 'center' },
  pe: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 10, gap: 6 },
});
