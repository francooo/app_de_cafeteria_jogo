import { EMBLEMAS, progressoNivel } from '@bah/regras';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { milhar } from '../src/checkin/regras';
import { useVisitas } from '../src/checkin/Visitas';
import { AVATARES, AvatarGrande, avatarDe } from '../src/componentes/Avatar';
import { BarraAbas, useAlturaBarra } from '../src/componentes/BarraAbas';
import { BarraProgresso } from '../src/componentes/BarraProgresso';
import { BotaoContornado } from '../src/componentes/BotaoContornado';
import { BotaoRedondo } from '../src/componentes/BotaoRedondo';
import { BotaoTexto } from '../src/componentes/BotaoTexto';
import { FaixaVisitas } from '../src/componentes/Faixa';
import { Icone, Risco, type NomeIcone } from '../src/componentes/Icone';
import { FolhaCompartilhar } from '../src/progresso/FolhaCompartilhar';
import { EMBLEMA_GANHO } from '../src/progresso/imagens';
import { bairrosVisitados } from '../src/progresso/regras';
import { useAtualizar } from '../src/progresso/useAtualizar';
import { useAvisos } from '../src/progresso/useAvisos';
import { useSessao } from '../src/sessao/Sessao';
import { cores, raios } from '../src/tema/tokens';

// Tela 18.
export default function Perfil() {
  const topo = Math.max(useSafeAreaInsets().top, 44);
  const barra = useAlturaBarra();
  const router = useRouter();
  const { eu } = useSessao();
  const { progresso, visitados } = useVisitas();
  const { novos } = useAvisos();
  const [folha, setFolha] = useState(false);
  useAtualizar();
  if (!eu) return null;

  const { nivel, xp, proximo, faltam, fracao } = progressoNivel(eu.xp);
  const bairros = bairrosVisitados(progresso);
  const ganhos = progresso.emblemas.flatMap((id) => EMBLEMAS.find((e) => e.id === id) ?? []);
  const um = (n: number, singular: string, plural: string) => (n === 1 ? singular : plural);

  return (
    <View style={s.tela}>
      <ScrollView contentContainerStyle={{ paddingTop: topo, paddingBottom: barra + 16 }}>
        <View style={s.topo}>
          <Image source={require('../assets/marca/logo.webp')} style={s.logo} accessible accessibilityLabel="Bah, Café!" />
          <View style={s.divisa} />
          <Text style={s.titulo} accessibilityRole="header" maxFontSizeMultiplier={1.2}>Perfil</Text>
          <View>
            <BotaoRedondo icone="sino" rotulo={novos ? 'Avisos, há novidades' : 'Avisos'} estilo={s.quadrado} aoTocar={() => router.push('/avisos')} />
            {novos && <View style={s.ponto} pointerEvents="none" />}
          </View>
          <BotaoRedondo icone="ajustes" rotulo="Configurações" estilo={s.quadrado} aoTocar={() => router.push('/configuracoes')} />
        </View>
        <View style={s.corpo}>
          <Image source={require('../assets/cenarios/faixa-orla.webp')} style={s.faixa} contentFit="cover" />
          <View style={s.cabeca}>
            <View style={s.avatar}>
              <AvatarGrande id={eu.avatar} />
              <BotaoRedondo icone="editar" rotulo="Editar perfil" tamanho={21} estilo={s.lapis} aoTocar={() => router.push('/editar-perfil')} />
            </View>
            <View style={s.dados}>
              <Text style={s.nome} maxFontSizeMultiplier={1.2} numberOfLines={1} adjustsFontSizeToFit>{eu.nome}</Text>
              <View style={s.nivel}><Icone nome="bussola" tamanho={18} /><Text style={s.nivelTexto}>Explorador · Nível {nivel}</Text></View>
              <Text style={s.faltam}>Faltam {milhar(faltam)} XP para o nível {nivel + 1}</Text>
            </View>
          </View>

          <View style={s.resto}>
            <FaixaVisitas />
            <View style={s.linhaXp}><BarraProgresso fracao={fracao} altura={16} /><Text style={s.xp}>{milhar(xp)}/{milhar(proximo)} XP</Text></View>
            <View style={s.blocos}>
              <Bloco icone="xicara" n={visitados.size} texto={um(visitados.size, 'café', 'cafés')} fundo="#fbe6b4" aresta={cores.mostarda} cor={cores.espresso} aoTocar={() => router.dismissTo('/cafes')} />
              <Bloco icone="pino" n={bairros} texto={um(bairros, 'bairro', 'bairros')} fundo="#f3e2d0" aresta={cores.guaiba} cor={cores.guaiba} aoTocar={() => router.dismissTo('/batalha')} />
              <Bloco icone="emblema" n={ganhos.length} texto={um(ganhos.length, 'emblema', 'emblemas')} fundo="#e3e5cd" aresta={cores.chimarrao} cor={cores.chimarrao} aoTocar={() => router.push('/emblemas')} />
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Passaporte POA" onPress={() => router.push('/passaporte')} style={({ pressed }) => [s.passaporte, pressed && s.tocado]}>
              <Image source={require('../assets/cenarios/passaporte-poa.webp')} style={s.mapa} contentFit="contain" />
              <View style={s.passaporteNome}>
                <Text style={s.passaporteTexto} maxFontSizeMultiplier={1.15}>Passaporte{'\n'}POA</Text>
                <Risco largura={72} />
              </View>
            </Pressable>
            <View style={s.entre}>
              <Text style={s.secao} accessibilityRole="header">Emblemas</Text>
              <BotaoTexto texto="Ver todos" aoTocar={() => router.push('/emblemas')} />
            </View>
            {ganhos.length === 0 ? <Text style={s.nenhum}>Nenhum ainda. O primeiro check-in já vale um.</Text> : (
              <View style={s.tres}>
                {ganhos.slice(-3).reverse().map((e) => (
                  <View key={e.id} style={s.emblema}>
                    <Image source={EMBLEMA_GANHO[e.id]} style={s.medalha} contentFit="contain" />
                    <Text style={s.emblemaNome} maxFontSizeMultiplier={1.2}>{e.nome}</Text>
                  </View>
                ))}
              </View>
            )}
            <BotaoContornado texto="Compartilhar" icone={<Icone nome="compartilhar" tamanho={22} />} aoTocar={() => setFolha(true)} />
          </View>
        </View>
      </ScrollView>
      <BarraAbas ativa={null} aoTocar={(aba) => router.dismissTo(`/${aba}`)} />
      <FolhaCompartilhar
        aberta={folha} aoFechar={() => setFolha(false)} imagem={AVATARES[avatarDe(eu.avatar)].imagem} titulo={`${eu.nome} · Nível ${nivel}`}
        texto={`${visitados.size} ${um(visitados.size, 'café visitado', 'cafés visitados')} em Porto Alegre, no Bah, Café!`}
      />
    </View>
  );
}

type PropsBloco = { icone: NomeIcone; n: number; texto: string; fundo: string; aresta: string; cor: string; aoTocar: () => void };
function Bloco({ icone, n, texto, fundo, aresta, cor, aoTocar }: PropsBloco) {
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={`${n} ${texto}`} onPress={aoTocar}
      style={({ pressed }) => [s.bloco, { backgroundColor: fundo, boxShadow: `inset 0 -5px 0 ${aresta}` }, pressed && s.tocado]}
    >
      <Icone nome={icone} tamanho={28} cor={cor} />
      <Text style={s.blocoNumero} maxFontSizeMultiplier={1.2}>{n}</Text>
      <Text style={s.blocoTexto} maxFontSizeMultiplier={1.2}>{texto}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.latte },
  tocado: { transform: [{ scale: 0.98 }] },
  topo: { minHeight: 60, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 10, width: '100%', maxWidth: 560, alignSelf: 'center' },
  logo: { width: 96, height: 49 },
  divisa: { width: 2, height: 38, borderRadius: 2, backgroundColor: cores.divisoria },
  titulo: { flex: 1, fontFamily: 'DynaPuff_700Bold', fontSize: 26, lineHeight: 32, color: cores.espresso },
  quadrado: { borderRadius: 16, boxShadow: '0 4px 12px rgba(59,36,22,0.3)' },
  ponto: { position: 'absolute', right: 9, top: 9, width: 15, height: 15, borderRadius: 8, backgroundColor: cores.coral, borderWidth: 2, borderColor: cores.creme },
  corpo: { width: '100%', maxWidth: 560, alignSelf: 'center' },
  faixa: { width: '100%', height: 82, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  cabeca: { flexDirection: 'row', minHeight: 126 },
  avatar: { width: 146, marginLeft: 10, marginTop: -42 },
  lapis: { position: 'absolute', left: 96, top: 104, width: 44, height: 44, boxShadow: '0 4px 12px rgba(59,36,22,0.3)' },
  dados: { flex: 1, paddingTop: 8, paddingRight: 14, paddingLeft: 4, alignItems: 'flex-start' },
  nome: { fontFamily: 'DynaPuff_700Bold', fontSize: 30, lineHeight: 36, color: cores.espresso },
  nivel: { minHeight: 34, marginTop: 4, borderRadius: 17, paddingHorizontal: 10, backgroundColor: cores.begeForte, flexDirection: 'row', alignItems: 'center', gap: 5 },
  nivelTexto: { flexShrink: 1, fontFamily: 'Nunito_700Bold', fontSize: 14, lineHeight: 20, color: cores.espresso },
  faltam: { marginTop: 6, fontFamily: 'Nunito_600SemiBold', fontSize: 14.5, lineHeight: 19, color: cores.espresso },
  resto: { paddingHorizontal: 14, paddingTop: 6, gap: 14 },
  linhaXp: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  xp: { fontFamily: 'Nunito_800ExtraBold', fontSize: 15, lineHeight: 20, color: cores.espresso },
  blocos: { flexDirection: 'row', gap: 8 },
  bloco: { flex: 1, borderRadius: 20, paddingTop: 10, paddingBottom: 12, alignItems: 'center', gap: 1 },
  blocoNumero: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 25, lineHeight: 30, color: cores.espresso },
  blocoTexto: { fontFamily: 'Nunito_600SemiBold', fontSize: 14, lineHeight: 19, color: cores.espresso },
  passaporte: { minHeight: 104, borderRadius: raios.raioCartao, backgroundColor: cores.creme, overflow: 'hidden', justifyContent: 'center', boxShadow: '0 2px 9px rgba(120,72,30,0.14)' },
  mapa: { position: 'absolute', right: 2, top: 14, width: '55%', height: 76 },
  passaporteNome: { marginLeft: 14, alignSelf: 'flex-start' },
  passaporteTexto: { fontFamily: 'DynaPuff_700Bold', fontSize: 19.5, lineHeight: 25, color: cores.espresso, transform: [{ rotate: '-3deg' }] },
  entre: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  secao: { fontFamily: 'DynaPuff_700Bold', fontSize: 23, lineHeight: 29, color: cores.espresso },
  nenhum: { fontFamily: 'Nunito_600SemiBold', fontSize: 16, lineHeight: 23, color: cores.espresso, backgroundColor: cores.bege, borderRadius: 18, overflow: 'hidden', paddingHorizontal: 14, paddingVertical: 12 },
  tres: { flexDirection: 'row', gap: 8 },
  emblema: { flex: 1, maxWidth: 180, borderRadius: raios.raioCartao, backgroundColor: cores.creme, paddingTop: 8, paddingBottom: 10, paddingHorizontal: 4, alignItems: 'center', gap: 4, boxShadow: '0 2px 9px rgba(120,72,30,0.14)' },
  medalha: { width: 96, height: 82 },
  emblemaNome: { fontFamily: 'Nunito_800ExtraBold', fontSize: 14, lineHeight: 17, color: cores.espresso, textAlign: 'center' },
});
