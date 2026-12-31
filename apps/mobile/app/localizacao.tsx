import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BotaoPrincipal } from '../src/componentes/BotaoPrincipal';
import { BotaoTexto } from '../src/componentes/BotaoTexto';
import { Icone } from '../src/componentes/Icone';
import { marcarPedido, permitirLocalizacao } from '../src/localizacao/useLocalizacao';
import { cores } from '../src/tema/tokens';

// Tela 21. Aparece uma vez, antes da caixa de permissão do sistema.
export default function PedidoDeLocalizacao() {
  const bordas = useSafeAreaInsets();
  const router = useRouter();
  const [ocupado, setOcupado] = useState(false);
  useEffect(() => { void marcarPedido(); }, []);
  const sair = () => (router.canGoBack() ? router.back() : router.replace('/mapa'));

  async function permitir() {
    setOcupado(true);
    await permitirLocalizacao().catch(() => false);
    sair();
  }

  return (
    <View style={[s.tela, { paddingTop: Math.max(bordas.top, 44), paddingBottom: bordas.bottom + 20 }]}>
      <ScrollView contentContainerStyle={s.conteudo}>
        <Image source={require('../assets/cenarios/maquete-bairros.webp')} style={s.maquete} contentFit="contain" />
        <View style={s.textos}>
          <Text style={s.titulo} accessibilityRole="header" maxFontSizeMultiplier={1.3}>Onde tem café perto de você?</Text>
          <Text style={s.texto}>Com a localização ligada, o mapa mostra os cafés à sua volta e a visita é confirmada na hora do check-in.</Text>
        </View>
        <View style={s.nota}>
          <Icone nome="cadeado" tamanho={22} />
          <Text style={s.notaTexto}>Usada só com o app aberto. A posição só é enviada no check-in, e o servidor não a guarda.</Text>
        </View>
      </ScrollView>
      <View style={s.pe}>
        <BotaoPrincipal texto="Permitir localização" aoTocar={() => void permitir()} desativado={ocupado} />
        <BotaoTexto texto="Agora não" aoTocar={sair} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.latte },
  conteudo: { flexGrow: 1, paddingHorizontal: 24, paddingVertical: 8, alignItems: 'center', justifyContent: 'center', gap: 18 },
  maquete: { width: '100%', maxWidth: 340, aspectRatio: 340 / 187 },
  textos: { gap: 8 },
  titulo: { fontFamily: 'DynaPuff_700Bold', fontSize: 31, lineHeight: 37, color: cores.espresso, textAlign: 'center' },
  texto: { fontFamily: 'Nunito_600SemiBold', fontSize: 17, lineHeight: 25, color: cores.espresso, textAlign: 'center' },
  nota: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: cores.bege, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10, maxWidth: 420 },
  notaTexto: { flex: 1, fontFamily: 'Nunito_600SemiBold', fontSize: 15, lineHeight: 20, color: cores.espresso },
  pe: { paddingHorizontal: 20, paddingTop: 10, gap: 6, width: '100%', maxWidth: 480, alignSelf: 'center' },
});
