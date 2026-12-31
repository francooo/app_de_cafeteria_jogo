import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { milhar } from '../src/checkin/regras';
import { useVisitas } from '../src/checkin/Visitas';
import { BotaoPrincipal } from '../src/componentes/BotaoPrincipal';
import { BotaoTexto } from '../src/componentes/BotaoTexto';
import { FLAMULAS, type Time } from '../src/componentes/Flamulas';
import { FundoRaios } from '../src/componentes/FundoRaios';
import { FolhaCompartilhar } from '../src/progresso/FolhaCompartilhar';
import { BANDEIRAS } from '../src/progresso/imagens';
import { parteNaSemana } from '../src/progresso/regras';
import { useAtualizar } from '../src/progresso/useAtualizar';
import { useSessao } from '../src/sessao/Sessao';
import { cores, raios } from '../src/tema/tokens';

const DEGRAUS = [
  { lugar: 2, altura: 118, flamula: 74, fundo: cores.guaiba, cor: cores.cremeClaro },
  { lugar: 1, altura: 172, flamula: 92, fundo: cores.mostarda, cor: cores.espresso },
  { lugar: 3, altura: 86, flamula: 66, fundo: cores.madeira, cor: cores.cremeClaro },
];

// Tela 47.
export default function Resultado() {
  const bordas = useSafeAreaInsets();
  const router = useRouter();
  const { eu } = useSessao();
  const { batalha, progresso } = useVisitas();
  const { falhou, tentar } = useAtualizar();
  const [folha, setFolha] = useState(false);
  const podio = batalha?.anterior.placar.filter((l) => l.pontos > 0).slice(0, 3);
  const campeao = podio?.[0]?.bairro as Time | undefined;
  const titulo = !batalha ? (falhou ? 'O placar não veio' : 'Só um instante')
    : !campeao ? 'Semana sem pontos' : campeao === eu?.time ? 'Seu time venceu!' : `${campeao} venceu!`;
  const parte = batalha && parteNaSemana(progresso, batalha.anterior.semana);

  return (
    <View style={s.tela}>
      <FundoRaios fundo={cores.latte} raio="#f7ddb4" />
      <ScrollView contentContainerStyle={[s.conteudo, { paddingTop: Math.max(bordas.top, 44) + 12 }]}>
        <View accessibilityLiveRegion="polite">
          <Text style={[s.texto, s.meio]}>Resultado da semana</Text>
          <Text style={s.titulo} accessibilityRole="header" maxFontSizeMultiplier={1.15}>{titulo}</Text>
        </View>
        {!batalha && (falhou
          ? <Text style={[s.texto, s.meio]}>Confira a internet e tente de novo.</Text>
          : <ActivityIndicator size="large" color={cores.mostardaFunda} accessibilityLabel="Buscando o resultado" />)}
        {batalha && !campeao && <Text style={[s.texto, s.meio]}>Nenhum dos oito bairros recebeu check-in na semana passada.</Text>}
        {campeao && podio && (
          <View style={s.podio}>
            {DEGRAUS.map((d) => {
              const l = podio[d.lugar - 1];
              if (!l) return <View key={d.lugar} style={s.coluna} />;
              return (
                <View key={d.lugar} style={s.coluna} accessible accessibilityLabel={`${d.lugar}º lugar, ${l.bairro}, ${milhar(l.pontos)} pontos`}>
                  <Image source={FLAMULAS[l.bairro as Time]} style={{ width: d.flamula, height: d.flamula }} contentFit="contain" />
                  <Text style={s.bairro} maxFontSizeMultiplier={1.1}>{l.bairro}</Text>
                  <View style={[s.degrau, { height: d.altura, backgroundColor: d.fundo }]}>
                    <Text style={[s.lugar, { color: d.cor }]} maxFontSizeMultiplier={1}>{d.lugar}º</Text>
                    <Text style={[s.pontos, { color: d.cor }]} maxFontSizeMultiplier={1.1}>{milhar(l.pontos)}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
        {parte && eu?.time && (
          <View style={s.parte}>
            <Image source={BANDEIRAS[eu.time as Time].imagem} style={s.bandeira} contentFit="contain" />
            <View style={s.divisa} />
            <View style={s.flex}>
              <Text style={s.parteTitulo}>Sua parte</Text>
              <Text style={s.menor}>
                {parte.checkins === 0 ? 'Você não fez check-in nessa semana.'
                  : `${parte.checkins} ${parte.checkins === 1 ? 'check-in' : 'check-ins'} e ${milhar(parte.pontos)} pontos para os bairros`}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
      <View style={[s.pe, { paddingBottom: bordas.bottom + 20 }]}>
        {!batalha && falhou ? <BotaoPrincipal texto="Tentar de novo" aoTocar={tentar} /> : <BotaoPrincipal texto="Ver a batalha nova" aoTocar={() => router.dismissTo('/batalha')} />}
        {campeao ? <BotaoTexto texto="Compartilhar" aoTocar={() => setFolha(true)} /> : <BotaoTexto texto="Voltar" aoTocar={() => (router.canGoBack() ? router.back() : router.replace('/batalha'))} />}
      </View>
      {campeao && podio && (
        <FolhaCompartilhar
          aberta={folha} aoFechar={() => setFolha(false)} imagem={FLAMULAS[campeao]} titulo={`${campeao} venceu!`}
          texto={`${milhar(podio[0]!.pontos)} pontos na batalha da semana do Bah, Café!`}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.latte },
  flex: { flex: 1 },
  meio: { textAlign: 'center' },
  conteudo: { flexGrow: 1, paddingHorizontal: 16, paddingBottom: 10, gap: 14, width: '100%', maxWidth: 480, alignSelf: 'center' },
  texto: { fontFamily: 'Nunito_600SemiBold', fontSize: 17, lineHeight: 25, color: cores.espresso },
  titulo: { fontFamily: 'DynaPuff_700Bold', fontSize: 36, lineHeight: 43, color: cores.espresso, textAlign: 'center' },
  podio: { minHeight: 320, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 10 },
  coluna: { flex: 1, maxWidth: 120, alignItems: 'center', gap: 6 },
  bairro: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 15, lineHeight: 18, color: cores.espresso, textAlign: 'center' },
  degrau: { width: '100%', borderTopLeftRadius: 20, borderTopRightRadius: 20, alignItems: 'center', justifyContent: 'center' },
  lugar: { fontFamily: 'DynaPuff_700Bold', fontSize: 38, lineHeight: 44 },
  pontos: { fontFamily: 'Nunito_800ExtraBold', fontSize: 14, lineHeight: 19 },
  parte: { borderRadius: raios.raioCartao, backgroundColor: cores.creme, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, boxShadow: '0 2px 9px rgba(120,72,30,0.14)' },
  bandeira: { width: 56, height: 52 },
  divisa: { width: 2, height: 46, borderRadius: 2, backgroundColor: cores.divisoria },
  parteTitulo: { fontFamily: 'DynaPuff_700Bold', fontSize: 19, lineHeight: 25, color: cores.espresso },
  menor: { fontFamily: 'Nunito_600SemiBold', fontSize: 15, lineHeight: 21, color: cores.espresso },
  pe: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 10, gap: 6 },
});
