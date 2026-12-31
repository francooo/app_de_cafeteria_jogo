import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cores, raios } from '../tema/tokens';
import { BotaoRedondo } from './BotaoRedondo';

type Props = { titulo: string; aberta: boolean; aoFechar: () => void; children: ReactNode };

/** Painel que sobe do pé da tela. Fecha no X, tocando fora ou no voltar do aparelho. */
export function Folha({ titulo, aberta, aoFechar, children }: Props) {
  const bordas = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  return (
    <Modal visible={aberta} transparent animationType="fade" onRequestClose={aoFechar} statusBarTranslucent navigationBarTranslucent>
      <View style={s.fundo}>
        <Pressable style={StyleSheet.absoluteFill} onPress={aoFechar} accessible={false} importantForAccessibility="no" />
        <Animated.View
          entering={SlideInDown.duration(260)}
          accessibilityViewIsModal
          style={[s.folha, { maxHeight: Math.round(height * 0.83), paddingBottom: bordas.bottom + 24 }]}
        >
          <View style={s.topo}>
            <Text style={s.titulo} accessibilityRole="header" maxFontSizeMultiplier={1.3}>{titulo}</Text>
            <BotaoRedondo icone="fechar" rotulo="Fechar" tamanho={22} aoTocar={aoFechar} estilo={s.fechar} />
          </View>
          {children}
        </Animated.View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  fundo: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(59,36,22,0.6)' },
  folha: {
    backgroundColor: cores.latte, borderTopLeftRadius: raios.raioFolha, borderTopRightRadius: raios.raioFolha,
    paddingTop: 18, paddingHorizontal: 16, gap: 14, width: '100%', maxWidth: 560, alignSelf: 'center',
  },
  topo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  titulo: { flex: 1, fontFamily: 'DynaPuff_700Bold', fontSize: 27, lineHeight: 33, color: cores.espresso },
  fechar: { backgroundColor: cores.begeForte },
});
