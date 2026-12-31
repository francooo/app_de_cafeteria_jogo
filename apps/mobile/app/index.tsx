import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BotaoPrincipal } from '../src/componentes/BotaoPrincipal';
import { BotaoTexto } from '../src/componentes/BotaoTexto';
import { cores, textos } from '../src/tema/tokens';

// Tela 1. Os dois botões levam ao login: é a conta que diz se falta escolher nome e bairro.
export default function BoasVindas() {
  const bordas = useSafeAreaInsets();
  const rota = useRouter();
  const { height } = useWindowDimensions();
  const topo = Math.max(bordas.top, 44) + 48;
  const pe = bordas.bottom + 16;
  // Em telas baixas a orla encolhe, para os dois botões caberem sem rolar.
  const alturaOrla = Math.min(320, Math.max(180, height - topo - pe - 362));
  return (
    <ScrollView
      style={s.tela}
      contentContainerStyle={[s.conteudo, { paddingTop: topo, paddingBottom: pe }]}
      bounces={false}
    >
      <Image source={require('../assets/marca/logo.webp')} style={s.logo} accessibilityLabel="Bah, Café!" accessible />
      <Text style={s.frase}>Encontre cafés, registre visitas e suba no placar do seu bairro.</Text>
      <View style={[s.orla, { height: alturaOrla }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Image source={require('../assets/cenarios/orla-abertura.webp')} style={s.orlaImagem} contentFit="cover" contentPosition="right" />
        <LinearGradient colors={['rgba(250,235,220,0)', cores.latte]} style={s.orlaPe} />
      </View>
      <View style={s.acoes}>
        <BotaoPrincipal texto="Começar" raios aoTocar={() => rota.push('/entrar')} />
        <BotaoTexto texto="Já tenho conta" aoTocar={() => rota.push('/entrar')} />
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.latte },
  conteudo: { flexGrow: 1, alignItems: 'center' },
  logo: { width: 308, height: 158 },
  frase: { ...textos.corpo, fontSize: 19, lineHeight: 27, color: cores.espresso, textAlign: 'center', marginTop: 10, marginHorizontal: 32, maxWidth: 275 },
  orla: { width: '100%', marginTop: 22, overflow: 'hidden' },
  orlaImagem: { width: '100%', height: '100%' },
  orlaPe: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 32 },
  acoes: { width: '100%', maxWidth: 480, paddingTop: 6, paddingHorizontal: 24, gap: 10 },
});
