import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { cores } from '../tema/tokens';

export const AVATARES = {
  perfil: { nome: 'Boina', imagem: require('../../assets/pessoas/avatar-perfil.webp') as number },
  rafa: { nome: 'Cabelo castanho', imagem: require('../../assets/pessoas/avatar-rafa.webp') as number },
  juca: { nome: 'Barba e óculos', imagem: require('../../assets/pessoas/avatar-juca.webp') as number },
  marina: { nome: 'Cachos e brincos', imagem: require('../../assets/pessoas/avatar-marina.webp') as number },
  lia: { nome: 'Cabelo ruivo', imagem: require('../../assets/pessoas/avatar-lia.webp') as number },
} as const;
export type IdAvatar = keyof typeof AVATARES;
export const avatarDe = (id: string): IdAvatar => (Object.hasOwn(AVATARES, id) ? (id as IdAvatar) : 'perfil');

/** Avatar grande, no lugar de 138 por 167. O da boina já traz a moldura; os outros ganham um anel. */
export function AvatarGrande({ id }: { id: string }) {
  const qual = avatarDe(id);
  const { imagem, nome } = AVATARES[qual];
  return (
    <View style={s.lugar} accessible accessibilityRole="image" accessibilityLabel={`Seu avatar: ${nome}`}>
      <Image source={imagem} style={qual === 'perfil' ? s.moldura : s.redondo} contentFit={qual === 'perfil' ? 'contain' : 'cover'} />
    </View>
  );
}

const s = StyleSheet.create({
  lugar: { width: 138, height: 167, alignItems: 'center' },
  moldura: { width: 138, height: 167 },
  redondo: { marginTop: 10, width: 126, height: 126, borderRadius: 63, borderWidth: 5, borderColor: cores.mostarda },
});
