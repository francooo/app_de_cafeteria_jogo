import { useRef, useState, type ComponentRef } from 'react';
import { Image, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { BotaoPrincipal } from '../componentes/BotaoPrincipal';
import { Folha } from '../componentes/Folha';
import { FundoRaios } from '../componentes/FundoRaios';
import { cores } from '../tema/tokens';
import { compartilharImagem } from './gerarImagem';

type Props = { aberta: boolean; aoFechar: () => void; imagem: number; titulo: string; texto: string };

// Tela 49. As figuras usam o Image do React Native: o do Expo pode sair em branco na foto do cartão.
export function FolhaCompartilhar({ aberta, aoFechar, imagem, titulo, texto }: Props) {
  const cartao = useRef<ComponentRef<typeof View>>(null);
  const [ocupado, setOcupado] = useState(false);

  async function escolher() {
    setOcupado(true);
    try {
      await compartilharImagem(cartao).catch(() => Share.share({ message: `${titulo}. ${texto}` }));
    } catch { /* desistiu */ } finally {
      setOcupado(false);
    }
  }

  return (
    <Folha titulo="Compartilhar" aberta={aberta} aoFechar={aoFechar}>
      <ScrollView style={s.rola} contentContainerStyle={s.conteudo}>
        <View ref={cartao} collapsable={false} style={s.cartao}>
          <FundoRaios fundo={cores.latte} raio="#f7ddb4" />
          <Image source={require('../../assets/marca/logo.webp')} style={s.logo} resizeMode="contain" />
          <Image source={imagem} style={s.imagem} resizeMode="contain" />
          <Text style={s.titulo} maxFontSizeMultiplier={1.1}>{titulo}</Text>
          <Text style={s.texto} maxFontSizeMultiplier={1.1}>{texto}</Text>
        </View>
        <BotaoPrincipal texto={ocupado ? 'Preparando…' : 'Escolher app'} desativado={ocupado} aoTocar={() => void escolher()} />
      </ScrollView>
    </Folha>
  );
}

const s = StyleSheet.create({
  rola: { flexGrow: 0, flexShrink: 1 },
  conteudo: { gap: 14, paddingBottom: 10 },
  cartao: { borderRadius: 22, borderWidth: 3, borderColor: cores.mostarda, overflow: 'hidden', alignItems: 'center', padding: 14, gap: 6, backgroundColor: cores.latte },
  logo: { width: 112, height: 58 },
  imagem: { width: 170, height: 148 },
  titulo: { fontFamily: 'DynaPuff_700Bold', fontSize: 25, lineHeight: 31, color: cores.espresso, textAlign: 'center' },
  texto: { fontFamily: 'Nunito_600SemiBold', fontSize: 16, lineHeight: 23, color: cores.espresso, textAlign: 'center' },
});
