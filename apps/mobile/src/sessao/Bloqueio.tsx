import { Image } from 'expo-image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BotaoPrincipal } from '../componentes/BotaoPrincipal';
import { BotaoTexto } from '../componentes/BotaoTexto';
import { MensagemErro } from '../componentes/MensagemErro';
import { cores } from '../tema/tokens';
import { useSessao } from './Sessao';
import { useTranca } from './Tranca';

/** O pedido do celular aparece sozinho; os botões são para quem cancelou ou errou. */
export function Bloqueio() {
  const bordas = useSafeAreaInsets();
  const { eu, sair } = useSessao();
  const { destrancar } = useTranca();
  const [erro, setErro] = useState<string | null>(null);
  const ocupado = useRef(false);

  const tentar = useCallback(async () => {
    if (ocupado.current) return;
    ocupado.current = true;
    setErro(null);
    const r = await destrancar();
    ocupado.current = false;
    if (r === 'nao') setErro('Não deu para confirmar. Tente de novo.');
    if (r === 'sem_tranca') setErro('O celular está sem senha de tela. Entre com o Google.');
  }, [destrancar]);
  useEffect(() => { void tentar(); }, [tentar]);

  return (
    <ScrollView style={s.tela} contentContainerStyle={[s.conteudo, { paddingTop: bordas.top + 24, paddingBottom: bordas.bottom + 24 }]}>
      <Image source={require('../../assets/marca/logo.webp')} style={s.logo} contentFit="contain" accessible accessibilityLabel="Bah, Café!" />
      <Text style={s.titulo} accessibilityRole="header">Oi, {eu?.nome ?? 'de novo'}!</Text>
      <Text style={s.texto}>Use a biometria ou a senha do celular para entrar.</Text>
      <View style={s.acoes}>
        <MensagemErro texto={erro} />
        <BotaoPrincipal texto="Desbloquear" aoTocar={() => void tentar()} />
        {/* Sai da conta neste aparelho. As visitas guardadas continuam, à espera da mesma conta. */}
        <BotaoTexto texto="Entrar com o Google" aoTocar={() => void sair()} />
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.latte },
  conteudo: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, gap: 10 },
  logo: { width: 250, height: 128, marginBottom: 12 },
  titulo: { fontFamily: 'DynaPuff_700Bold', fontSize: 31, lineHeight: 38, color: cores.espresso, textAlign: 'center' },
  texto: { fontFamily: 'Nunito_600SemiBold', fontSize: 17, lineHeight: 25, color: cores.espresso, textAlign: 'center', maxWidth: 320 },
  acoes: { width: '100%', maxWidth: 420, marginTop: 18, gap: 10 },
});
