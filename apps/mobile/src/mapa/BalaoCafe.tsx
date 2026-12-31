import { xpDaVisita } from '@bah/regras';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import { fotoDe } from '../cafes/fotos';
import type { Cafe } from '../cafes/lista';
import { Pino } from '../componentes/Icone';
import { cores } from '../tema/tokens';
import { paraMundo } from './geometria';
import type { Camera } from './useCamera';

const LARGURA = 274;

/** Balão da tela 4. Anda junto com o pino. */
export function BalaoCafe({ cafe, visitado, camera, aoAbrir }: { cafe: Cafe; visitado: boolean; camera: Camera; aoAbrir: () => void }) {
  const p = paraMundo(cafe.longitude, cafe.latitude);
  const { x, y } = p;
  const lugar = useAnimatedStyle(() => {
    const z = Math.exp(camera.lz.get());
    return { transform: [
      { translateX: camera.largura.get() / 2 + (x - camera.x.get()) * z - LARGURA / 2 },
      { translateY: camera.altura.get() / 2 + (y - camera.y.get()) * z + 10 },
    ] };
  });
  return (
    <Animated.View style={[s.lugar, lugar]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${cafe.nome}, ${cafe.bairro}. Abrir ficha`}
        onPress={aoAbrir}
        style={({ pressed }) => [s.balao, pressed && s.tocado]}
      >
        <View style={s.bico} />
        <Image source={fotoDe(cafe.id)} style={s.foto} contentFit="cover" />
        <View style={s.textos}>
          <Text style={s.nome} numberOfLines={3}>{cafe.nome}</Text>
          <View style={s.bairro}>
            <Pino tamanho={15} />
            <Text style={s.bairroTexto}>{cafe.bairro}</Text>
          </View>
        </View>
        <Text style={s.xp} maxFontSizeMultiplier={1.2}>+{xpDaVisita(!visitado, false).base} XP</Text>
      </Pressable>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  lugar: { position: 'absolute', left: 0, top: 0, width: LARGURA },
  balao: {
    minHeight: 78, borderRadius: 22, backgroundColor: cores.creme, paddingVertical: 8, paddingLeft: 8, paddingRight: 12,
    flexDirection: 'row', alignItems: 'center', gap: 10, boxShadow: '0 6px 18px rgba(59,36,22,0.35)',
  },
  tocado: { transform: [{ scale: 0.98 }] },
  bico: { position: 'absolute', top: -9, left: LARGURA / 2 - 10, width: 20, height: 20, borderRadius: 4, backgroundColor: cores.creme, transform: [{ rotate: '45deg' }] },
  foto: { width: 56, height: 56, borderRadius: 28 },
  textos: { flex: 1, gap: 1 },
  nome: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 16.5, lineHeight: 20, color: cores.espresso },
  bairro: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  bairroTexto: { flexShrink: 1, fontFamily: 'Nunito_600SemiBold', fontSize: 14, lineHeight: 19, color: cores.espresso },
  xp: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 14, lineHeight: 18, color: '#ffffff', backgroundColor: cores.guaiba, borderRadius: 16, overflow: 'hidden', paddingHorizontal: 10, paddingVertical: 6 },
});
