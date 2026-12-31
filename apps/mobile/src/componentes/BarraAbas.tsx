import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { cores } from '../tema/tokens';

// Comunidade entra aqui quando existir.
const ABAS = [
  { nome: 'mapa', titulo: 'Mapa', traco: 'M14.500 6.800L10 4.500 3 7.500v14l7-3 7.500 3.500 6.500-3V13M10 4.500v14M17.500 14v8M20.500 12.500s4-3.600 4-6.900a4 4 0 0 0-8 0c0 3.300 4 6.900 4 6.900zM20.500 6.500v-.8' },
  { nome: 'cafes', titulo: 'Cafés', traco: 'M6 10h14v4a6 6 0 0 1-6 6h-2a6 6 0 0 1-6-6zM20 11h1.500a2.800 2.800 0 0 1 0 5.600h-2.200M5 23h16M10 7c-1.500-1.500 1.500-2.500 0-4.500M13.500 7c-1.500-1.500 1.500-2.500 0-4.500M17 7c-1.500-1.500 1.500-2.500 0-4.500' },
  { nome: 'missoes', titulo: 'Missões', traco: 'M10 4H8a2.500 2.500 0 0 0-2.500 2.500v13A2.500 2.500 0 0 0 8 22h12a2.500 2.500 0 0 0 2.500-2.500v-13A2.500 2.500 0 0 0 20 4h-2M10.500 6.500h7V4.300a2 2 0 0 0-2-2h-3a2 2 0 0 0-2 2zM10.500 14l2.700 2.700 5-5.200' },
  { nome: 'batalha', titulo: 'Batalha', traco: 'M17.500 22L9 4.200M9 4.200C6.500 6.500 5 5 2 7.500l3 7c3-2.500 4.500-1 7.500-3.300M10.500 22L19 4.200M19 4.200c2.500 2.300 4 .8 7 3.300l-3 7c-3-2.500-4.500-1-7.500-3.300' },
] as const;
export type Aba = (typeof ABAS)[number]['nome'];

const FOLGA = 21;
/** Espaço que a barra ocupa, para o conteúdo não ficar embaixo dela. */
export const useAlturaBarra = () => 75 + Math.max(useSafeAreaInsets().bottom, FOLGA);

export function BarraAbas({ ativa, aoTocar }: { ativa: Aba | null; aoTocar: (aba: Aba) => void }) {
  const altura = useAlturaBarra();
  return (
    <View style={[s.barra, { height: altura }]} accessibilityRole="tablist">
      {ABAS.map(({ nome, titulo, traco }) => {
        const ligada = nome === ativa;
        return (
          <Pressable
            key={nome}
            accessibilityRole="tab"
            accessibilityLabel={titulo}
            accessibilityState={{ selected: ligada }}
            onPress={() => aoTocar(nome)}
            style={({ pressed }) => [s.aba, pressed && s.tocada]}
          >
            {ligada && <LinearGradient colors={['#f9c63a', cores.mostarda]} style={[StyleSheet.absoluteFill, s.fundo]} />}
            <Svg viewBox="0 0 28 24" width={35} height={30} fill="none">
              <Path d={traco} stroke={cores.espresso} strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" />
            </Svg>
            <Text style={[s.titulo, ligada && s.tituloLigado]} maxFontSizeMultiplier={1.2}>{titulo}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  barra: {
    position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', justifyContent: 'center', gap: 8,
    paddingTop: 7, paddingHorizontal: 8, backgroundColor: cores.creme, borderTopLeftRadius: 28, borderTopRightRadius: 28,
    boxShadow: '0 -3px 14px rgba(90,50,20,0.14)',
  },
  aba: { flex: 1, maxWidth: 130, height: 66, borderRadius: 22, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', gap: 2 },
  fundo: { zIndex: -1 },
  tocada: { transform: [{ scale: 0.965 }] },
  titulo: { fontFamily: 'Nunito_700Bold', fontSize: 12.5, lineHeight: 16, color: cores.espresso },
  tituloLigado: { fontFamily: 'Nunito_800ExtraBold' },
});
