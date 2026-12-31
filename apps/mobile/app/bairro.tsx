import { Image } from 'expo-image';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BotaoPrincipal } from '../src/componentes/BotaoPrincipal';
import { Flamulas, type Time } from '../src/componentes/Flamulas';
import { Risco } from '../src/componentes/Icone';
import { MensagemErro } from '../src/componentes/MensagemErro';
import { ErroApi } from '../src/sessao/api';
import { useSessao } from '../src/sessao/Sessao';
import { cores } from '../src/tema/tokens';

// Tela 2.
export default function EscolhaDoBairro() {
  const bordas = useSafeAreaInsets();
  const { mudar } = useSessao();
  const [time, setTime] = useState<Time | null>(null);
  const [nome, setNome] = useState('');
  const [foco, setFoco] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function comecar() {
    if (!time) return setErro('Escolha um bairro para o seu time.');
    if ([...nome.trim()].length < 2) return setErro('Escreva um nome com pelo menos 2 letras.');
    setOcupado(true);
    setErro(null);
    try {
      await mudar({ nome, time });
    } catch (e) {
      setErro(e instanceof ErroApi && e.status === 0
        ? 'Sem internet. Confira a conexão e tente de novo.'
        : 'Não deu para salvar. Tente de novo.');
    } finally {
      setOcupado(false);
    }
  }

  return (
    <KeyboardAvoidingView style={s.tela} behavior="padding">
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[s.conteudo, { paddingTop: Math.max(bordas.top, 44) + 6, paddingBottom: bordas.bottom + 28 }]}
      >
        <View style={s.topo}>
          <Image source={require('../assets/marca/logo.webp')} style={s.logo} accessible accessibilityLabel="Bah, Café!" />
          <View style={s.passo} accessible accessibilityLabel="Passo 2 de 2">
            <View style={[s.ponto, { backgroundColor: '#dcc3a2' }]} />
            <View style={[s.ponto, { backgroundColor: cores.mostarda }]} />
            <Text style={s.passoTexto}>2 de 2</Text>
          </View>
        </View>
        <Image source={require('../assets/cenarios/maquete-bairros.webp')} style={s.maquete} contentFit="contain" />
        <View style={s.tituloCaixa}>
          <Text style={s.titulo} accessibilityRole="header" maxFontSizeMultiplier={1.15}>Escolha o seu bairro</Text>
          <View style={s.risco}><Risco largura={110} /></View>
        </View>
        <Text style={s.apoio}>Seu time na batalha semanal. Dá pra trocar depois.</Text>
        <Flamulas escolhido={time} aoEscolher={(t) => { setTime(t); setErro(null); }} />
        <Text style={s.rotulo} nativeID="rotulo-nome">Como te chamamos?</Text>
        <TextInput
          accessibilityLabel="Como te chamamos?"
          accessibilityLabelledBy="rotulo-nome"
          value={nome}
          onChangeText={(t) => { setNome(t); setErro(null); }}
          onFocus={() => setFoco(true)}
          onBlur={() => setFoco(false)}
          maxLength={14}
          autoComplete="given-name"
          autoCapitalize="words"
          returnKeyType="done"
          style={[s.campo, foco && s.campoFoco]}
        />
        <View style={s.fim}>
          <MensagemErro texto={erro} />
          <BotaoPrincipal texto={ocupado ? 'Salvando…' : 'Começar a explorar'} raios={!ocupado} aoTocar={() => void comecar()} desativado={ocupado} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.latte },
  conteudo: { paddingHorizontal: 16, alignItems: 'center', width: '100%', maxWidth: 512, alignSelf: 'center' },
  topo: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', zIndex: 1 },
  logo: { width: 104, height: 53 },
  passo: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  ponto: { width: 11, height: 11, borderRadius: 6 },
  passoTexto: { marginLeft: 3, fontFamily: 'Nunito_800ExtraBold', fontSize: 15, lineHeight: 23, color: cores.espresso },
  maquete: { width: '100%', maxWidth: 362, aspectRatio: 362 / 199, marginTop: -22 },
  tituloCaixa: { marginTop: 2 },
  titulo: { fontFamily: 'DynaPuff_700Bold', fontSize: 31, lineHeight: 38, color: cores.espresso, textAlign: 'center' },
  risco: { position: 'absolute', right: 0, bottom: -9 },
  apoio: { fontFamily: 'Nunito_600SemiBold', fontSize: 15, lineHeight: 21, color: cores.espresso, marginTop: 13, marginBottom: 12, textAlign: 'center' },
  rotulo: { alignSelf: 'flex-start', fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 17, lineHeight: 23, color: cores.espresso, marginTop: 14, marginBottom: 6 },
  campo: {
    width: '100%', minHeight: 50, borderRadius: 16, borderWidth: 2, borderColor: cores.contorno, backgroundColor: cores.creme,
    paddingHorizontal: 16, fontFamily: 'Nunito_600SemiBold', fontSize: 17, color: cores.espresso,
  },
  campoFoco: { borderColor: cores.guaiba, borderWidth: 3, paddingHorizontal: 15 },
  fim: { width: '100%', marginTop: 14, gap: 10 },
});
