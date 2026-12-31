import { nivelDe } from '@bah/regras';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BotaoRedondo } from '../src/componentes/BotaoRedondo';
import { BotaoTexto } from '../src/componentes/BotaoTexto';
import { FLAMULAS, type Time } from '../src/componentes/Flamulas';
import { useSessao } from '../src/sessao/Sessao';
import { cores, raios } from '../src/tema/tokens';

// Provisória: a tela 18 completa vem na Fase 6.
export default function Perfil() {
  const bordas = useSafeAreaInsets();
  const router = useRouter();
  const { eu, sair } = useSessao();
  if (!eu) return null;
  return (
    <View style={[s.tela, { paddingTop: Math.max(bordas.top, 44) + 24, paddingBottom: bordas.bottom + 16 }]}>
      <BotaoRedondo icone="voltar" rotulo="Voltar" estilo={s.voltar} aoTocar={() => (router.canGoBack() ? router.back() : router.replace('/mapa'))} />
      <View style={s.cartao}>
        {eu.time && <Image source={FLAMULAS[eu.time as Time]} style={s.flamula} contentFit="contain" />}
        <Text style={s.nome} accessibilityRole="header">{eu.nome}</Text>
        <Text style={s.texto}>Time {eu.time} · Nível {nivelDe(eu.xp)}</Text>
        <Text style={s.texto}>{eu.email}</Text>
      </View>
      <Text style={s.texto}>Suas visitas, missões e emblemas vão aparecer aqui nas próximas versões.</Text>
      <BotaoTexto texto="Sair" aoTocar={() => void sair()} />
    </View>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.latte, alignItems: 'center', paddingHorizontal: 24, gap: 20 },
  voltar: { alignSelf: 'flex-start' },
  cartao: {
    width: '100%', maxWidth: 480, alignItems: 'center', gap: 6, padding: 20, borderRadius: raios.raioCartao,
    backgroundColor: cores.creme, boxShadow: '0 2px 9px rgba(120,72,30,0.14)',
  },
  flamula: { width: 96, height: 96 },
  nome: { fontFamily: 'DynaPuff_700Bold', fontSize: 33, lineHeight: 38, color: cores.espresso },
  texto: { fontFamily: 'Nunito_600SemiBold', fontSize: 16, lineHeight: 23, color: cores.espresso, textAlign: 'center' },
});
