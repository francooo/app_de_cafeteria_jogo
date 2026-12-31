import { PONTOS_BAIRRO } from '@bah/regras';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useExplorar } from '../../src/cafes/Explorar';
import { milhar } from '../../src/checkin/regras';
import { useVisitas } from '../../src/checkin/Visitas';
import { useAlturaBarra } from '../../src/componentes/BarraAbas';
import { BarraProgresso } from '../../src/componentes/BarraProgresso';
import { BotaoContornado } from '../../src/componentes/BotaoContornado';
import { BotaoTexto } from '../../src/componentes/BotaoTexto';
import { Icone } from '../../src/componentes/Icone';
import type { Time } from '../../src/componentes/Flamulas';
import { FolhaTime } from '../../src/progresso/FolhaTime';
import { BANDEIRAS, MEDALHA_LIDER } from '../../src/progresso/imagens';
import { posicaoDe, tempoRestante } from '../../src/progresso/regras';
import { useAtualizar } from '../../src/progresso/useAtualizar';
import { useSessao } from '../../src/sessao/Sessao';
import { cores, raios } from '../../src/tema/tokens';

// Tela 15.
export default function TelaBatalha() {
  const router = useRouter();
  const topo = Math.max(useSafeAreaInsets().top, 44);
  const barra = useAlturaBarra();
  const { eu, mudar } = useSessao();
  const { batalha, hoje } = useVisitas();
  const { setBairro } = useExplorar();
  const { falhou, tentar } = useAtualizar();
  const [folha, setFolha] = useState(false);
  const [agora, setAgora] = useState(Date.now);
  useEffect(() => {
    const relogio = setInterval(() => setAgora(Date.now()), 60_000);
    return () => clearInterval(relogio);
  }, []);

  const time = (eu?.time ?? null) as Time | null;
  const primeiro = batalha?.placar[0];
  const temLider = primeiro !== undefined && primeiro.pontos > 0;
  const minha = batalha && posicaoDe(batalha.placar, time);

  return (
    <View style={s.tela}>
      <ScrollView contentContainerStyle={{ paddingTop: topo, paddingBottom: barra + 16 }}>
        <Image source={require('../../assets/cenarios/topo-orla.webp')} style={s.orla} accessible accessibilityLabel="Bah, Café! com a orla do Guaíba" />
        <View style={s.corpo}>
          <View style={s.meio}>
            <Text style={s.titulo} accessibilityRole="header" maxFontSizeMultiplier={1.1} adjustsFontSizeToFit numberOfLines={1}>Batalha da semana</Text>
            <View style={s.prazo}><Icone nome="relogio" tamanho={18} /><Text style={s.prazoTexto}>Termina domingo · {tempoRestante(hoje, agora)}</Text></View>
          </View>

          {temLider ? (
            <Pressable
              accessibilityRole="button" accessibilityLabel={`Em primeiro, ${primeiro.bairro}, com ${milhar(primeiro.pontos)} pontos. Ver cafés do bairro`}
              onPress={() => { setBairro(primeiro.bairro); router.navigate('/cafes'); }} style={({ pressed }) => [s.lider, pressed && s.tocado]}
            >
              <Image source={require('../../assets/cenarios/rua-bairro-lider.webp')} style={s.rua} contentFit="cover" />
              <Image source={MEDALHA_LIDER} style={s.medalha} contentFit="contain" />
              <View style={s.liderTextos}>
                <Text style={[s.liderNome, primeiro.bairro.length > 12 && s.liderNomeLongo]} maxFontSizeMultiplier={1.1}>{primeiro.bairro}</Text>
                <Text style={s.liderPontos} maxFontSizeMultiplier={1.1}>{milhar(primeiro.pontos)} pts</Text>
              </View>
            </Pressable>
          ) : batalha && (
            <View style={s.zerada}>
              <Image source={MEDALHA_LIDER} style={s.medalhaZerada} contentFit="contain" />
              <View style={s.flex}>
                <Text style={s.time}>Ninguém na frente ainda</Text>
                <Text style={s.menor}>O próximo check-in num destes bairros já assume a liderança.</Text>
              </View>
            </View>
          )}

          {time && (
            <Pressable accessibilityRole="button" accessibilityHint="Trocar de time" onPress={() => setFolha(true)} style={({ pressed }) => [s.meuTime, pressed && s.tocado]}>
              <Image source={BANDEIRAS[time].imagem} style={s.bandeiraGrande} contentFit="contain" />
              <View style={s.divisa} />
              <View style={s.flex}>
                <Text style={s.seuTime}>Seu time</Text>
                <Text style={s.time}>{time}</Text>
                {minha && (
                  <Text style={s.menor}>
                    {minha.pontos ? `${minha.lugar}º lugar · ${milhar(minha.pontos)}${minha.falta ? ` · faltam ${milhar(minha.falta)}` : ''}` : 'Sem pontos nesta semana'}
                  </Text>
                )}
              </View>
              <Text style={s.trocar}>Trocar</Text>
            </Pressable>
          )}

          {batalha ? (
            <View style={s.placar}>
              {batalha.placar.map((l, i) => {
                const meu = l.bairro === time;
                const { imagem, cor } = BANDEIRAS[l.bairro as Time];
                return (
                  <View
                    key={l.bairro} accessible accessibilityLabel={`${i + 1}º, ${l.bairro}${meu ? ', seu time' : ''}, ${milhar(l.pontos)} pontos`}
                    style={[s.linha, i === batalha.placar.length - 1 && s.ultima, meu && s.minhaLinha]}
                  >
                    <View style={[s.lugar, i === 0 && temLider && s.lugarLider]}><Text style={s.lugarTexto} maxFontSizeMultiplier={1}>{i + 1}</Text></View>
                    <Image source={imagem} style={s.bandeira} contentFit="contain" />
                    <View style={s.nomeCaixa}>
                      <Text style={s.nome} maxFontSizeMultiplier={1.15}>{l.bairro}</Text>
                      {meu && <Text style={s.selo} maxFontSizeMultiplier={1.1}>Seu time</Text>}
                    </View>
                    <BarraProgresso fracao={temLider ? l.pontos / primeiro.pontos : 0} cor={cor} />
                    <Text style={s.pontos} maxFontSizeMultiplier={1.15}>{milhar(l.pontos)}</Text>
                  </View>
                );
              })}
            </View>
          ) : falhou ? (
            <View style={s.semPlacar}>
              <Text style={[s.texto, s.centro]}>Não deu para buscar o placar. Confira a internet.</Text>
              <BotaoContornado texto="Tentar de novo" aoTocar={tentar} />
            </View>
          ) : <ActivityIndicator size="large" color={cores.mostardaFunda} accessibilityLabel="Buscando o placar" style={s.semPlacar} />}

          <Text style={[s.menor, s.centro]}>Cada check-in vale {PONTOS_BAIRRO} pontos para o bairro do café. Bairro líder dá +50% de XP.</Text>
          <BotaoTexto texto="Ver o resultado da semana passada" aoTocar={() => router.push('/resultado')} />
        </View>
      </ScrollView>
      <FolhaTime aberta={folha} atual={time} aoFechar={() => setFolha(false)} aoEscolher={(t) => mudar({ time: t })} />
    </View>
  );
}

const nunito = { fontFamily: 'Nunito_600SemiBold', color: cores.espresso } as const;
const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.latte },
  flex: { flex: 1, gap: 1 },
  tocado: { transform: [{ scale: 0.98 }] },
  orla: { width: '100%', maxWidth: 560, alignSelf: 'center', aspectRatio: 390 / 109 },
  corpo: { paddingHorizontal: 12, marginTop: -4, gap: 10, width: '100%', maxWidth: 560, alignSelf: 'center' },
  meio: { alignItems: 'center' },
  titulo: { fontFamily: 'DynaPuff_700Bold', fontSize: 34, lineHeight: 41, color: cores.espresso },
  prazo: { minHeight: 34, marginTop: 4, borderRadius: 17, paddingHorizontal: 13, backgroundColor: cores.begeForte, flexDirection: 'row', alignItems: 'center', gap: 7 },
  prazoTexto: { fontFamily: 'Nunito_700Bold', fontSize: 15, lineHeight: 20, color: cores.espresso },
  lider: { minHeight: 112, borderRadius: raios.raioCartao, backgroundColor: cores.creme, overflow: 'hidden', justifyContent: 'center', boxShadow: '0 2px 9px rgba(120,72,30,0.14)' },
  rua: { position: 'absolute', right: 0, top: 3, width: 172, height: 106 },
  medalha: { position: 'absolute', left: 12, top: 13, width: 66, height: 89 },
  liderTextos: { marginLeft: 86, alignItems: 'flex-start', gap: 7 },
  liderNome: { fontFamily: 'DynaPuff_700Bold', fontSize: 29, lineHeight: 35, color: cores.espresso },
  liderNomeLongo: { fontSize: 19, lineHeight: 25 },
  liderPontos: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 20, lineHeight: 25, color: cores.espresso, backgroundColor: cores.mostarda, borderRadius: 18, overflow: 'hidden', paddingHorizontal: 14, paddingVertical: 5 },
  zerada: { borderRadius: raios.raioCartao, backgroundColor: cores.creme, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12, boxShadow: '0 2px 9px rgba(120,72,30,0.14)' },
  medalhaZerada: { width: 50, height: 66, opacity: 0.5 },
  meuTime: { borderRadius: raios.raioCartao, borderWidth: 2.5, borderColor: '#e08a7c', backgroundColor: '#f9d6c9', paddingVertical: 8, paddingLeft: 12, paddingRight: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  bandeiraGrande: { width: 56, height: 52 },
  divisa: { width: 2, height: 46, borderRadius: 2, backgroundColor: '#e0a597' },
  seuTime: { ...nunito, fontSize: 15, lineHeight: 20 },
  time: { fontFamily: 'DynaPuff_700Bold', fontSize: 21, lineHeight: 26, color: cores.espresso },
  menor: { ...nunito, fontSize: 14, lineHeight: 19 },
  texto: { ...nunito, fontSize: 16, lineHeight: 23 },
  centro: { textAlign: 'center' },
  trocar: { fontFamily: 'Nunito_800ExtraBold', fontSize: 14, lineHeight: 19, color: cores.espresso, textDecorationLine: 'underline' },
  placar: { borderRadius: raios.raioCartao, backgroundColor: cores.creme, padding: 6, boxShadow: '0 2px 9px rgba(120,72,30,0.14)' },
  linha: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 6, paddingVertical: 4, borderBottomWidth: 1.5, borderColor: '#f0dcc4' },
  ultima: { borderBottomWidth: 0 },
  minhaLinha: { borderWidth: 2.5, borderBottomWidth: 2.5, borderColor: cores.coral, borderRadius: 16, backgroundColor: '#f9d6c9', paddingHorizontal: 3.5 },
  lugar: { width: 27, height: 27, borderRadius: 14, backgroundColor: '#ebd0ae', alignItems: 'center', justifyContent: 'center' },
  lugarLider: { backgroundColor: cores.mostarda },
  lugarTexto: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 15, lineHeight: 20, color: cores.espresso },
  bandeira: { width: 34, height: 31 },
  nomeCaixa: { width: 104, alignItems: 'flex-start' },
  nome: { fontFamily: 'Nunito_800ExtraBold', fontSize: 14.5, lineHeight: 18, color: cores.espresso },
  selo: { fontFamily: 'Nunito_700Bold', fontSize: 12, lineHeight: 17, color: '#ffffff', backgroundColor: '#c43d31', borderRadius: 9, overflow: 'hidden', paddingHorizontal: 8 },
  pontos: { minWidth: 50, textAlign: 'right', fontFamily: 'Nunito_800ExtraBold', fontSize: 14.5, lineHeight: 19, color: cores.espresso },
  semPlacar: { paddingVertical: 24, gap: 12 },
});
