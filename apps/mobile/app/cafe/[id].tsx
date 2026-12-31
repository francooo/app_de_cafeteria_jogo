import { xpDaVisita } from '@bah/regras';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fotoDe } from '../../src/cafes/fotos';
import { useExplorar } from '../../src/cafes/Explorar';
import { enderecoDe, pertinho, textoDistancia } from '../../src/cafes/lista';
import { BarraAbas, useAlturaBarra } from '../../src/componentes/BarraAbas';
import { BotaoPrincipal } from '../../src/componentes/BotaoPrincipal';
import { BotaoRedondo } from '../../src/componentes/BotaoRedondo';
import { BotaoTexto } from '../../src/componentes/BotaoTexto';
import { FolhaProblema } from '../../src/componentes/FolhaProblema';
import { Icone, Pino, Risco } from '../../src/componentes/Icone';
import { cores, raios } from '../../src/tema/tokens';

// Tela 8. O check-in, a missão e o bairro líder entram na Fase 5.
export default function Ficha() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const topo = Math.max(useSafeAreaInsets().top, 44);
  const barra = useAlturaBarra();
  const { cafes, setBairro, mostrarNoMapa } = useExplorar();
  const [folha, setFolha] = useState(false);
  const cafe = cafes.find((c) => c.id === id);
  const vizinhos = useMemo(() => (cafe ? pertinho(cafe, cafes) : []), [cafe, cafes]);
  const voltar = () => (router.canGoBack() ? router.back() : router.replace('/cafes'));

  if (!cafe) {
    return (
      <View style={[s.tela, s.sumiu, { paddingTop: topo + 24 }]}>
        <Text style={s.secao} accessibilityRole="header">Este café saiu da lista</Text>
        <BotaoTexto texto="Voltar" aoTocar={voltar} />
      </View>
    );
  }

  const compartilhar = () => void Share.share({
    message: `${cafe.nome}\n${cafe.endereco ? `${cafe.endereco}, ` : ''}${cafe.bairro}, Porto Alegre\n`
      + `https://www.google.com/maps/search/?api=1&query=${cafe.latitude},${cafe.longitude}`,
  }).catch(() => {});

  return (
    <View style={s.tela}>
      <ScrollView contentContainerStyle={{ paddingTop: topo, paddingBottom: barra + 16 }}>
        <View style={s.fachada}>
          <Image source={require('../../assets/cenarios/fachada-cafe.webp')} style={StyleSheet.absoluteFill} contentFit="cover" />
          <BotaoRedondo icone="voltar" rotulo="Voltar" aoTocar={voltar} estilo={s.voltar} />
          <BotaoRedondo icone="compartilhar" rotulo="Compartilhar" tamanho={23} aoTocar={compartilhar} estilo={s.compartilhar} />
        </View>
        <View style={s.corpo}>
          <View style={s.nomeCaixa}>
            <Text style={s.nome} accessibilityRole="header" maxFontSizeMultiplier={1.3}>{cafe.nome}</Text>
            <View style={s.risco}><Risco largura={96} /></View>
          </View>
          <View style={s.endereco}>
            <Pino />
            <Text style={s.texto}>{enderecoDe(cafe)} · {cafe.bairro}</Text>
          </View>
          <View style={s.acoes}>
            <Acao texto="Ver bairro" icone={<Icone nome="casa" tamanho={18} />} aoTocar={() => { setBairro(cafe.bairro); router.dismissTo('/cafes'); }} />
            <Acao azul texto="Ver no mapa" icone={<Icone nome="mapa" tamanho={19} cor={cores.guaibaFundo} />} aoTocar={() => { mostrarNoMapa(cafe.id); router.dismissTo('/mapa'); }} />
          </View>
          <BotaoPrincipal texto="Check-in em breve" desativado aoTocar={() => {}} />
          <View style={s.historico}>
            <Text style={s.secao} accessibilityRole="header">Histórico</Text>
            <Text style={s.textoMenor}>Você ainda não veio aqui. A primeira visita vale {xpDaVisita(true, false).base} XP.</Text>
          </View>
          <BotaoTexto texto="Algo errado neste café? Avise" aoTocar={() => setFolha(true)} />
          {vizinhos.length > 0 && (
            <View style={s.perto}>
              <Text style={s.secao} accessibilityRole="header">Pertinho daqui</Text>
              {vizinhos.map(({ cafe: v, metros }) => (
                <Pressable
                  key={v.id} accessibilityRole="button" accessibilityLabel={`${v.nome}, ${textoDistancia(metros)}`}
                  onPress={() => router.push({ pathname: '/cafe/[id]', params: { id: v.id } })}
                  style={({ pressed }) => [s.vizinho, pressed && s.tocado]}
                >
                  <Image source={fotoDe(v.id)} style={s.vizinhoFoto} contentFit="cover" />
                  <Text style={s.vizinhoNome}>{v.nome}</Text>
                  <Text style={s.vizinhoDistancia}>{textoDistancia(metros)}</Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
      <BarraAbas ativa="cafes" aoTocar={(aba) => router.dismissTo(`/${aba}`)} />
      <FolhaProblema cafe={cafe} aberta={folha} aoFechar={() => setFolha(false)} />
    </View>
  );
}

function Acao({ texto, icone, azul = false, aoTocar }: { texto: string; icone: ReactNode; azul?: boolean; aoTocar: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={aoTocar} style={({ pressed }) => [s.acao, azul && s.acaoAzul, pressed && s.tocado]}>
      {icone}
      <Text style={[s.acaoTexto, azul && s.acaoTextoAzul]}>{texto}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.latte },
  sumiu: { alignItems: 'center', paddingHorizontal: 24, gap: 12 },
  fachada: { marginHorizontal: 5, aspectRatio: 380 / 184, borderTopLeftRadius: 26, borderTopRightRadius: 26, overflow: 'hidden' },
  voltar: { position: 'absolute', left: 12, top: 10 },
  compartilhar: { position: 'absolute', right: 11, top: 10 },
  corpo: { marginTop: -20, paddingTop: 16, paddingHorizontal: 16, gap: 12, backgroundColor: cores.latte, borderTopLeftRadius: 26, borderTopRightRadius: 26 },
  nomeCaixa: { alignSelf: 'flex-start', paddingBottom: 8 },
  nome: { fontFamily: 'DynaPuff_700Bold', fontSize: 33, lineHeight: 38, color: cores.espresso },
  risco: { position: 'absolute', left: 0, bottom: -4 },
  endereco: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  texto: { flex: 1, fontFamily: 'Nunito_600SemiBold', fontSize: 16, lineHeight: 23, color: cores.espresso },
  textoMenor: { fontFamily: 'Nunito_600SemiBold', fontSize: 15, lineHeight: 22, color: cores.espresso },
  acoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  acao: { minHeight: 44, borderRadius: 22, paddingHorizontal: 13, backgroundColor: cores.begeForte, flexDirection: 'row', alignItems: 'center', gap: 7 },
  acaoAzul: { backgroundColor: '#d7e3e6' },
  acaoTexto: { fontFamily: 'Nunito_700Bold', fontSize: 15, lineHeight: 20, color: cores.espresso },
  acaoTextoAzul: { color: cores.guaibaFundo },
  tocado: { transform: [{ scale: 0.98 }] },
  historico: { backgroundColor: '#f5e0c8', borderRadius: raios.raioMissao, paddingHorizontal: 16, paddingVertical: 14, gap: 8 },
  secao: { fontFamily: 'DynaPuff_700Bold', fontSize: 21, lineHeight: 26, color: cores.espresso },
  perto: { gap: 8 },
  vizinho: { minHeight: 52, borderRadius: raios.raioCartao, backgroundColor: cores.creme, paddingVertical: 6, paddingLeft: 8, paddingRight: 14, flexDirection: 'row', alignItems: 'center', gap: 10, boxShadow: '0 2px 9px rgba(120,72,30,0.14)' },
  vizinhoFoto: { width: 40, height: 40, borderRadius: 12 },
  vizinhoNome: { flex: 1, fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 16, lineHeight: 20, color: cores.espresso },
  vizinhoDistancia: { fontFamily: 'Nunito_600SemiBold', fontSize: 14, lineHeight: 19, color: cores.espresso },
});
