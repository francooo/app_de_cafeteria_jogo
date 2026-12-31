import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BotaoRedondo } from '../componentes/BotaoRedondo';
import { cores } from '../tema/tokens';

type Props = { arte: ReactNode; titulo: string; texto: ReactNode; extra?: ReactNode; pe?: ReactNode; aoVoltar?: () => void };

/** Molde das telas 24 e 26: arte, título, explicação e botões embaixo. */
export function Situacao({ arte, titulo, texto, extra, pe, aoVoltar }: Props) {
  const bordas = useSafeAreaInsets();
  return (
    <View style={[s.tela, { paddingTop: Math.max(bordas.top, 44) + 4, paddingBottom: bordas.bottom + 20 }]}>
      {aoVoltar && (
        <View style={s.topo}>
          <BotaoRedondo icone="voltar" rotulo="Voltar" aoTocar={aoVoltar} estilo={s.voltar} />
          <Text style={s.topoTitulo} accessibilityRole="header">Check-in</Text>
        </View>
      )}
      <ScrollView contentContainerStyle={s.conteudo}>
        {arte}
        <View style={s.textos} accessibilityLiveRegion="polite">
          <Text style={s.titulo} accessibilityRole="header" maxFontSizeMultiplier={1.3}>{titulo}</Text>
          <Text style={s.texto}>{texto}</Text>
        </View>
        {extra}
      </ScrollView>
      {pe && <View style={s.pe}>{pe}</View>}
    </View>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.latte },
  topo: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingBottom: 10 },
  voltar: { borderRadius: 16, boxShadow: '0 4px 12px rgba(59,36,22,0.3)' },
  topoTitulo: { flex: 1, fontFamily: 'DynaPuff_700Bold', fontSize: 27, lineHeight: 33, color: cores.espresso },
  conteudo: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 18, paddingHorizontal: 24, paddingVertical: 8 },
  textos: { gap: 8, maxWidth: 420 },
  titulo: { fontFamily: 'DynaPuff_700Bold', fontSize: 31, lineHeight: 37, color: cores.espresso, textAlign: 'center' },
  texto: { fontFamily: 'Nunito_600SemiBold', fontSize: 17, lineHeight: 25, color: cores.espresso, textAlign: 'center' },
  pe: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 10, gap: 6 },
});
