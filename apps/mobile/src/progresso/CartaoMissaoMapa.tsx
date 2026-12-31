import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useVisitas } from '../checkin/Visitas';
import { cores } from '../tema/tokens';
import { FOTO_MISSAO } from './imagens';
import { situacaoDasMissoes } from './regras';

/** Rodapé da tela 3: a primeira missão ainda não cumprida. */
type Props = { estilo: StyleProp<ViewStyle>; aoMedir: (altura: number) => void; aoTocar: () => void };
export function CartaoMissaoMapa({ estilo, aoMedir, aoTocar }: Props) {
  const { progresso, hoje } = useVisitas();
  const m = situacaoDasMissoes(progresso, hoje).find((x) => !x.concluida)?.missao;
  return (
    <Pressable accessibilityRole="button" accessibilityHint="Abrir missões" onPress={aoTocar}
      onLayout={(e) => aoMedir(e.nativeEvent.layout.height)} style={({ pressed }) => [s.cartao, estilo, pressed && s.tocado]}>
      <Image source={FOTO_MISSAO[m?.id ?? 'fiel']} style={s.foto} contentFit="cover" />
      <View style={s.divisa} />
      <View style={s.textos}>
        <Text style={s.nome} numberOfLines={2} maxFontSizeMultiplier={1.2}>{m?.nome ?? 'Tudo cumprido'}</Text>
        <Text style={s.texto} numberOfLines={2} maxFontSizeMultiplier={1.2}>{m?.descricao ?? 'As semanais voltam na segunda'}</Text>
      </View>
      {m && <Text style={s.xp} maxFontSizeMultiplier={1.2}>+{m.xp} XP</Text>}
    </Pressable>
  );
}

const s = StyleSheet.create({
  cartao: {
    position: 'absolute', left: 12, right: 12, maxWidth: 560, minHeight: 74, borderRadius: 22, backgroundColor: cores.creme,
    flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 10, boxShadow: '0 6px 18px rgba(59,36,22,0.3)',
  },
  tocado: { transform: [{ scale: 0.98 }] },
  foto: { width: 54, height: 54, borderRadius: 16 },
  divisa: { width: 2, height: 46, borderRadius: 2, backgroundColor: cores.divisoria },
  textos: { flex: 1, gap: 2 },
  nome: { fontFamily: 'DynaPuff_700Bold', fontSize: 17, lineHeight: 22, color: cores.espresso },
  texto: { fontFamily: 'Nunito_600SemiBold', fontSize: 14, lineHeight: 18, color: cores.espresso },
  xp: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 16, lineHeight: 21, color: cores.espresso, backgroundColor: cores.mostarda, borderRadius: 18, overflow: 'hidden', paddingHorizontal: 10, paddingVertical: 6, flexShrink: 0 },
});
