import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BotaoContornado } from '../src/componentes/BotaoContornado';
import { BotaoTexto } from '../src/componentes/BotaoTexto';
import { Icone, LogoGoogle } from '../src/componentes/Icone';
import { MensagemErro } from '../src/componentes/MensagemErro';
import { BASE, ErroApi } from '../src/sessao/api';
import { googleDisponivel } from '../src/sessao/google';
import { useSessao } from '../src/sessao/Sessao';
import { cores } from '../src/tema/tokens';

function mensagem(e: unknown): string {
  if (e instanceof ErroApi && e.status === 0) return 'Sem internet. Confira a conexão e tente de novo.';
  if (e instanceof ErroApi && e.status === 409) return 'Esse e-mail já está ligado a outra conta Google.';
  // O código ajuda a descobrir problemas de cadastro no Google durante os testes.
  const codigo = e instanceof ErroApi ? e.codigo : (e as { code?: unknown } | null)?.code;
  return `Não deu para entrar com o Google. Tente de novo.${codigo ? ` (${String(codigo)})` : ''}`;
}

// Tela 19. O e-mail com código e a Apple entram quando os serviços deles estiverem configurados.
export default function Entrar() {
  const bordas = useSafeAreaInsets();
  const rota = useRouter();
  const { entrarComGoogle } = useSessao();
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function entrar() {
    setOcupado(true);
    setErro(null);
    try {
      await entrarComGoogle(); // ao dar certo, o layout troca de tela sozinho
    } catch (e) {
      setErro(mensagem(e));
    } finally {
      setOcupado(false);
    }
  }

  return (
    <View style={s.tela}>
      <View style={[s.topo, { paddingTop: Math.max(bordas.top, 44) + 4 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          onPress={() => (rota.canGoBack() ? rota.back() : rota.replace('/'))}
          style={({ pressed }) => [s.voltar, pressed && s.tocado]}
        >
          <Icone nome="voltar" />
        </Pressable>
        <Text style={s.titulo} accessibilityRole="header">Entrar</Text>
      </View>
      <ScrollView contentContainerStyle={[s.conteudo, { paddingBottom: bordas.bottom + 24 }]}>
        <View style={s.orla} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Image source={require('../assets/cenarios/orla-abertura.webp')} style={s.orlaImagem} contentFit="cover" contentPosition="right" />
          <LinearGradient colors={['rgba(250,235,220,0)', cores.latte]} style={s.orlaPe} />
        </View>
        <Text style={s.frase}>Seu progresso fica guardado na conta.</Text>
        <MensagemErro texto={erro} />
        {googleDisponivel ? (
          <BotaoContornado
            texto={ocupado ? 'Entrando…' : 'Continuar com Google'}
            icone={<LogoGoogle />}
            aoTocar={() => void entrar()}
            desativado={ocupado}
          />
        ) : (
          <Text style={s.frase}>O login no iPhone ainda não está disponível.</Text>
        )}
        <Text style={s.aceite}>Ao continuar, você confirma que tem 16 anos ou mais e aceita os Termos de Uso e a Política de Privacidade.</Text>
        <View style={s.textos}>
          <BotaoTexto texto="Termos" aoTocar={() => void Linking.openURL(`${BASE}/termos`).catch(() => {})} />
          <BotaoTexto texto="Privacidade" aoTocar={() => void Linking.openURL(`${BASE}/privacidade`).catch(() => {})} />
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.latte },
  topo: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingBottom: 10 },
  voltar: {
    width: 48, height: 48, borderRadius: 16, backgroundColor: cores.creme, alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 4px 12px rgba(59,36,22,0.3)',
  },
  tocado: { transform: [{ scale: 0.965 }] },
  titulo: { flex: 1, fontFamily: 'DynaPuff_700Bold', fontSize: 27, lineHeight: 31, color: cores.espresso },
  conteudo: { paddingHorizontal: 16, paddingTop: 4, gap: 12, width: '100%', maxWidth: 512, alignSelf: 'center' },
  orla: { height: 190, marginHorizontal: -16, overflow: 'hidden' },
  orlaImagem: { position: 'absolute', right: 0, top: -40, width: '100%', minWidth: 470, height: 265 },
  orlaPe: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 23 },
  aceite: { fontFamily: 'Nunito_600SemiBold', fontSize: 15, lineHeight: 21, color: cores.espresso, textAlign: 'center', marginTop: 4 },
  textos: { flexDirection: 'row', justifyContent: 'center', gap: 28, marginTop: -8 },
  frase: { fontFamily: 'Nunito_600SemiBold', fontSize: 17, lineHeight: 24, color: cores.espresso },
});
