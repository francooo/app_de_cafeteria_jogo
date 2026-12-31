import { nivelDe } from '@bah/regras';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { milhar } from '../src/checkin/regras';
import { useVisitas } from '../src/checkin/Visitas';
import { BotaoPrincipal } from '../src/componentes/BotaoPrincipal';
import { BotaoTexto } from '../src/componentes/BotaoTexto';
import { Icone } from '../src/componentes/Icone';
import { MensagemErro } from '../src/componentes/MensagemErro';
import { TelaInterna } from '../src/componentes/TelaInterna';
import { EMBLEMA_FECHADO } from '../src/progresso/imagens';
import { useSessao } from '../src/sessao/Sessao';
import { cores, raios } from '../src/tema/tokens';

// Tela 45.
export default function ExcluirConta() {
  const router = useRouter();
  const { eu } = useSessao();
  const { visitados, progresso, excluirConta } = useVisitas();
  const [entendi, setEntendi] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  if (!eu) return null;

  async function excluir() {
    setOcupado(true);
    setErro(null);
    try {
      await excluirConta(); // ao terminar, o app volta sozinho para a abertura
    } catch {
      setErro('Não deu para excluir agora. Confira a internet e tente de novo.');
      setOcupado(false);
    }
  }
  const n = visitados.size, m = progresso.emblemas.length;
  const perdas = [
    `${milhar(eu.xp)} XP e nível ${nivelDe(eu.xp)}`,
    `${n} ${n === 1 ? 'café visitado' : 'cafés visitados'}`,
    `${m} ${m === 1 ? 'emblema' : 'emblemas'}`,
    'Seu nome, e-mail e time',
  ];

  return (
    <TelaInterna
      titulo="Excluir conta"
      pe={(
        <>
          <MensagemErro texto={erro} />
          <BotaoPrincipal perigo texto={ocupado ? 'Excluindo…' : 'Excluir minha conta'} desativado={!entendi || ocupado} aoTocar={() => void excluir()} />
          <BotaoTexto texto="Manter a conta" aoTocar={() => { if (!ocupado) { if (router.canGoBack()) router.back(); else router.replace('/configuracoes'); } }} />
        </>
      )}
    >
      <Image source={EMBLEMA_FECHADO.gole} style={s.medalha} contentFit="contain" />
      <Text style={s.titulo}>Isso apaga tudo</Text>
      <Text style={[s.texto, s.meio]}>Não dá para desfazer. Somem da sua conta:</Text>
      <View style={s.lista}>
        {perdas.map((p) => <View key={p} style={s.linha}><Icone nome="fechar" tamanho={18} cor={cores.coralFundo} /><Text style={s.texto}>{p}</Text></View>)}
      </View>
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: entendi }} onPress={() => setEntendi(!entendi)} style={s.aceite}>
        <View style={[s.caixa, entendi && s.marcada]}>{entendi && <Icone nome="certo" tamanho={20} cor={cores.cremeClaro} />}</View>
        <Text style={[s.texto, s.flex]}>Entendi que não dá para recuperar.</Text>
      </Pressable>
    </TelaInterna>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1 },
  meio: { textAlign: 'center' },
  medalha: { width: 170, height: 166, alignSelf: 'center' },
  titulo: { fontFamily: 'DynaPuff_700Bold', fontSize: 31, lineHeight: 38, color: cores.espresso, textAlign: 'center' },
  texto: { fontFamily: 'Nunito_600SemiBold', fontSize: 16, lineHeight: 23, color: cores.espresso },
  lista: { borderRadius: raios.raioCartao, backgroundColor: cores.creme, padding: 14, gap: 9, boxShadow: '0 2px 9px rgba(120,72,30,0.14)' },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  aceite: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 4 },
  caixa: { width: 30, height: 30, borderRadius: 9, borderWidth: 2.5, borderColor: cores.contorno, backgroundColor: cores.creme, alignItems: 'center', justifyContent: 'center' },
  marcada: { borderColor: cores.chimarrao, backgroundColor: cores.chimarrao },
});
