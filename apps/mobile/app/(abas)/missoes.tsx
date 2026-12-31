import type { Missao } from '@bah/regras';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useExplorar } from '../../src/cafes/Explorar';
import { useVisitas } from '../../src/checkin/Visitas';
import { useAlturaBarra } from '../../src/componentes/BarraAbas';
import { BarraProgresso } from '../../src/componentes/BarraProgresso';
import { BotaoPrincipal } from '../../src/componentes/BotaoPrincipal';
import { FaixaVisitas } from '../../src/componentes/Faixa';
import { Certo } from '../../src/componentes/Icone';
import { Raios } from '../../src/componentes/Raios';
import { FOTO_MISSAO } from '../../src/progresso/imagens';
import { situacaoDasMissoes } from '../../src/progresso/regras';
import { useAtualizar } from '../../src/progresso/useAtualizar';
import { cores, raios } from '../../src/tema/tokens';

const ABAS = [
  { periodo: 'diaria', texto: 'Diárias', renova: 'Renovam à meia-noite' },
  { periodo: 'semanal', texto: 'Semanais', renova: 'Renovam na segunda-feira' },
] as const;

// Telas 11 e 12.
export default function TelaMissoes() {
  const router = useRouter();
  const topo = Math.max(useSafeAreaInsets().top, 44);
  const barra = useAlturaBarra();
  const { setBairro } = useExplorar();
  const { progresso, hoje } = useVisitas();
  const [aba, setAba] = useState<(typeof ABAS)[number]>(ABAS[0]);
  useAtualizar();

  return (
    <ScrollView style={s.tela} contentContainerStyle={{ paddingTop: topo, paddingBottom: barra + 16 }}>
      <Image source={require('../../assets/cenarios/topo-orla-mate.webp')} style={s.orla} accessible accessibilityLabel="Bah, Café! com a orla do Guaíba" />
      <View style={s.corpo}>
        <View style={s.meio}>
          <View>
            <Text style={s.titulo} accessibilityRole="header" maxFontSizeMultiplier={1.15}>Missões</Text>
            <View style={[s.raios, { right: -42 }]}><Raios /></View>
            <View style={[s.raios, { left: -42, transform: [{ scaleX: -1 }] }]}><Raios /></View>
          </View>
          <Text style={s.texto}>{aba.renova}</Text>
        </View>
        <FaixaVisitas />
        <View style={s.seletor} accessibilityRole="tablist">
          {ABAS.map((a) => (
            <Pressable key={a.periodo} accessibilityRole="tab" accessibilityState={{ selected: a === aba }} onPress={() => setAba(a)} style={[s.opcao, a === aba && s.ligada]}>
              <Text style={[s.opcaoTexto, a === aba && s.opcaoLigada]} maxFontSizeMultiplier={1.3}>{a.texto}</Text>
            </Pressable>
          ))}
        </View>
        {situacaoDasMissoes(progresso, hoje).filter((x) => x.missao.periodo === aba.periodo).map((x) => <CartaoMissao key={x.missao.id} {...x} />)}
        <BotaoPrincipal texto="Ver cafés no mapa" aoTocar={() => { setBairro(null); router.navigate('/mapa'); }} />
      </View>
    </ScrollView>
  );
}

function CartaoMissao({ missao, feito, concluida }: { missao: Missao; feito: number; concluida: boolean }) {
  return (
    <View
      style={s.cartao} accessible
      accessibilityLabel={`${missao.nome}. ${missao.descricao}. Vale ${missao.xp} XP. ${concluida ? 'Concluída' : `${feito} de ${missao.alvo}`}`}
    >
      <Image source={FOTO_MISSAO[missao.id]} style={s.foto} contentFit="cover" />
      <View style={s.divisa} />
      <View style={s.textos}>
        <View style={s.linhaNome}>
          <Text style={s.nome}>{missao.nome}</Text>
          <Text style={s.xp} maxFontSizeMultiplier={1.3}>+{missao.xp} XP</Text>
        </View>
        <Text style={s.descricao}>{missao.descricao}</Text>
        <View style={s.linhaBarra}>
          <BarraProgresso fracao={feito / missao.alvo} cor={concluida ? cores.chimarrao : cores.mostarda} />
          {concluida ? <><Certo tamanho={22} /><Text style={[s.conta, s.contaFeita]}>Concluída</Text></> : <Text style={s.conta}>{feito}/{missao.alvo}</Text>}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.latte },
  orla: { width: '100%', maxWidth: 560, alignSelf: 'center', aspectRatio: 390 / 110 },
  corpo: { paddingHorizontal: 14, marginTop: -8, gap: 10, width: '100%', maxWidth: 560, alignSelf: 'center' },
  meio: { alignItems: 'center' },
  titulo: { fontFamily: 'DynaPuff_700Bold', fontSize: 46, lineHeight: 52, color: cores.espresso },
  raios: { position: 'absolute', top: 2 },
  texto: { fontFamily: 'Nunito_600SemiBold', fontSize: 16, lineHeight: 23, color: cores.espresso },
  seletor: { flexDirection: 'row', backgroundColor: '#f1d9bd', borderRadius: 28, padding: 3 },
  opcao: { flex: 1, minHeight: 44, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  ligada: { backgroundColor: cores.mostarda, boxShadow: '0 2px 6px rgba(90,50,20,0.2)' },
  opcaoTexto: { fontFamily: 'Nunito_700Bold', fontSize: 17, lineHeight: 23, color: cores.espresso },
  opcaoLigada: { fontFamily: 'BricolageGrotesque_800ExtraBold' },
  cartao: { borderRadius: raios.raioCartao, backgroundColor: cores.creme, padding: 8, paddingRight: 12, flexDirection: 'row', alignItems: 'center', gap: 11, boxShadow: '0 2px 9px rgba(120,72,30,0.14)' },
  foto: { width: 78, height: 78, borderRadius: raios.raioMissao },
  divisa: { width: 2, height: 62, borderRadius: 2, backgroundColor: cores.divisoria },
  textos: { flex: 1, gap: 4 },
  linhaNome: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 6 },
  nome: { flexShrink: 1, fontFamily: 'DynaPuff_700Bold', fontSize: 18, lineHeight: 24, color: cores.espresso },
  xp: { flexShrink: 0, fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 14, lineHeight: 19, color: cores.cremeClaro, backgroundColor: cores.guaiba, borderRadius: 13, overflow: 'hidden', paddingHorizontal: 9, paddingVertical: 3 },
  descricao: { fontFamily: 'Nunito_600SemiBold', fontSize: 14.5, lineHeight: 19, color: cores.espresso },
  linhaBarra: { flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 26 },
  conta: { fontFamily: 'Nunito_800ExtraBold', fontSize: 15, lineHeight: 20, color: cores.espresso },
  contaFeita: { fontSize: 14.5, color: '#38582a' },
});
