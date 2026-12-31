import { progressoNivel, type Ganho } from '@bah/regras';
import { Image, type ImageSource } from 'expo-image';
import { useState } from 'react';
import { ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import Animated, { SlideInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Cafe } from '../cafes/lista';
import { BotaoPrincipal } from '../componentes/BotaoPrincipal';
import { BotaoTexto } from '../componentes/BotaoTexto';
import { FundoRaios } from '../componentes/FundoRaios';
import { Icone, type NomeIcone } from '../componentes/Icone';
import { cores } from '../tema/tokens';
import { comoGanhou, milhar, type Confirmado } from './regras';

const EMBLEMAS: Record<string, ImageSource> = {
  gole: require('../../assets/emblemas/primeiro-gole-conquistado.webp'),
  bf: require('../../assets/emblemas/explorador-do-bom-fim-conquistado.webp'),
  cedo: require('../../assets/emblemas/madrugador-conquistado.webp'),
  cb: require('../../assets/emblemas/lenda-da-cidade-baixa-conquistado.webp'),
  ce: require('../../assets/emblemas/alma-do-centro-conquistado.webp'),
  brique: require('../../assets/emblemas/domingo-de-brique-conquistado.webp'),
  volta: require('../../assets/emblemas/volta-a-cidade-conquistado.webp'),
  vinte: require('../../assets/emblemas/cafezeiro-de-carteirinha-conquistado.webp'),
};

function linhaDe(g: Ganho): { icone: NomeIcone; cor: string; texto: string; valor: string } {
  switch (g.tipo) {
    case 'visita': return { icone: 'xicara', cor: cores.guaiba, texto: g.primeira ? 'Primeira visita' : 'Nova visita', valor: `+${g.xp} XP` };
    case 'bonus_lider': return { icone: 'coroa', cor: '#9a6a00', texto: 'Bônus do bairro líder', valor: `+${g.xp} XP` };
    case 'pontos_bairro': return { icone: 'pino', cor: '#c43d31', texto: `Para ${g.bairro}`, valor: `+${g.pontos} pontos` };
    case 'missao': return { icone: 'bandeira', cor: cores.chimarrao, texto: `Missão ${g.nome}`, valor: `+${g.xp} XP` };
    case 'emblema': return { icone: 'emblema', cor: '#9a6a00', texto: `Emblema ${g.nome}`, valor: `+${g.xp} XP` };
  }
}

/** Telas 10, 27 e 28, nessa ordem. */
export function Comemoracao({ cafe, resultado, aoTerminar }: { cafe: Cafe | undefined; resultado: Confirmado; aoTerminar: () => void }) {
  const [passo, setPasso] = useState(0);
  const emblemas = resultado.ganhos.filter((g) => g.tipo === 'emblema');
  const subiu = resultado.nivelDepois > resultado.nivelAntes;
  const passos = ['confirmada', ...(subiu ? ['nivel'] : []), ...emblemas.map((e) => e.id)];
  const seguir = () => (passo + 1 < passos.length ? setPasso(passo + 1) : aoTerminar());
  const atual = passos[passo]!;
  if (atual === 'confirmada') return <Confirmada cafe={cafe} resultado={resultado} aoSeguir={seguir} />;
  if (atual === 'nivel') return <Nivel xp={resultado.xpTotal} aoSeguir={seguir} />;
  const e = emblemas.find((x) => x.id === atual)!;
  return <Emblema key={e.id} id={e.id} nome={e.nome} xp={e.xp} aoSeguir={seguir} />;
}

function Confirmada({ cafe, resultado, aoSeguir }: { cafe: Cafe | undefined; resultado: Confirmado; aoSeguir: () => void }) {
  const bordas = useSafeAreaInsets();
  const { nivel, xp, proximo, fracao } = progressoNivel(resultado.xpTotal);
  return (
    <View style={s.fundo}>
      {/* Ampliada para esconder os dois botões desenhados na arte. */}
      <View style={s.foto}><Image source={require('../../assets/cenarios/fachada-cafe.webp')} style={s.arte} contentFit="cover" /></View>
      <Animated.View entering={SlideInDown.duration(320)} style={[s.folha, { paddingBottom: bordas.bottom + 18 }]}>
        <View style={s.alca} />
        <ScrollView contentContainerStyle={s.lista}>
          <View style={s.cabeca}>
            <Animated.View entering={ZoomIn.delay(180).springify().damping(12)} style={s.certo}><Icone nome="certo" tamanho={36} cor={cores.cremeClaro} /></Animated.View>
            <View style={s.cabecaTextos} accessibilityLiveRegion="polite">
              <Text style={s.confirmada} accessibilityRole="header" maxFontSizeMultiplier={1.3}>Presença confirmada!</Text>
              {cafe && <Text style={s.corpo}>{cafe.nome} · {cafe.bairro}</Text>}
            </View>
          </View>
          {resultado.ganhos.map(linhaDe).map((l) => (
            <View key={l.texto} style={s.linha} accessible accessibilityLabel={`${l.texto}, ${l.valor}`}>
              <View style={[s.disco, { backgroundColor: l.cor }]}><Icone nome={l.icone} tamanho={23} cor={cores.cremeClaro} /></View>
              <View style={s.divisa} />
              <Text style={s.linhaTexto}>{l.texto}</Text>
              <Text style={s.linhaValor}>{l.valor}</Text>
            </View>
          ))}
          <View style={s.total}>
            <View style={s.totalLinha}>
              <Text style={s.totalTexto} maxFontSizeMultiplier={1.4}>Total +{milhar(resultado.xpGanho)} XP</Text>
              <Text style={s.totalNivel}>Nível {nivel} · {milhar(xp)}/{milhar(proximo)} XP</Text>
            </View>
            <View style={s.barra}><View style={[s.cheia, { width: `${fracao * 100}%` }]} /></View>
          </View>
        </ScrollView>
        <View style={s.peFolha}><BotaoPrincipal texto="Continuar explorando" aoTocar={aoSeguir} /></View>
      </Animated.View>
    </View>
  );
}

const compartilhar = (message: string) => void Share.share({ message }).catch(() => {});

function Nivel({ xp: total, aoSeguir }: { xp: number; aoSeguir: () => void }) {
  const bordas = useSafeAreaInsets();
  const { nivel, xp, proximo, faltam, fracao } = progressoNivel(total);
  return (
    <View style={s.fundo}>
      <FundoRaios fundo={cores.mostarda} raio="#f7c93b" />
      <ScrollView contentContainerStyle={[s.festa, { paddingTop: Math.max(bordas.top, 44) + 16 }]}>
        <Animated.View entering={ZoomIn.springify().damping(12)}>
          <Image source={require('../../assets/batalha/medalha-lider.webp')} style={s.medalha} contentFit="contain" />
        </Animated.View>
        <View accessibilityLiveRegion="polite">
          <Text style={[s.subiu, s.meio]}>Bah, subiu!</Text>
          <Text style={s.nivel} accessibilityRole="header" maxFontSizeMultiplier={1.2} adjustsFontSizeToFit numberOfLines={1}>Nível {nivel}</Text>
        </View>
        <Text style={[s.corpoMaior, s.meio]}>Faltam {milhar(faltam)} XP para o nível {nivel + 1}</Text>
        <View style={s.caixaXp}>
          <View style={s.barraXp}><View style={[s.cheiaXp, { width: `${fracao * 100}%` }]} /></View>
          <Text style={s.xp}>{milhar(xp)}/{milhar(proximo)} XP</Text>
        </View>
      </ScrollView>
      <View style={[s.pe, { paddingBottom: bordas.bottom + 20 }]}>
        <BotaoPrincipal escuro texto="Continuar" aoTocar={aoSeguir} />
        <BotaoTexto cor={cores.espresso} texto="Compartilhar" aoTocar={() => compartilhar(`Bah, subi para o nível ${nivel} no Bah, Café!`)} />
      </View>
    </View>
  );
}

function Emblema({ id, nome, xp, aoSeguir }: { id: string; nome: string; xp: number; aoSeguir: () => void }) {
  const bordas = useSafeAreaInsets();
  return (
    <View style={s.fundo}>
      <FundoRaios fundo={cores.latte} raio="#f7ddb4" />
      <ScrollView contentContainerStyle={[s.festa, { paddingTop: Math.max(bordas.top, 44) + 16 }]}>
        <Text style={s.novo}>Emblema novo</Text>
        <Animated.View entering={ZoomIn.springify().damping(12)}>
          <Image source={EMBLEMAS[id]} style={s.emblema} contentFit="contain" />
        </Animated.View>
        <Text style={s.emblemaNome} accessibilityRole="header" maxFontSizeMultiplier={1.3}>{nome}</Text>
        <Text style={[s.corpoMaior, s.meio]}>{comoGanhou(id)}</Text>
        <Text style={s.selo}>+{xp} XP</Text>
      </ScrollView>
      <View style={[s.pe, { paddingBottom: bordas.bottom + 20 }]}>
        <BotaoPrincipal texto="Continuar" aoTocar={aoSeguir} />
        <BotaoTexto texto="Compartilhar" aoTocar={() => compartilhar(`Ganhei o emblema ${nome} no Bah, Café!`)} />
      </View>
    </View>
  );
}

const texto = { fontFamily: 'Nunito_600SemiBold', fontSize: 16, lineHeight: 23, color: cores.espresso } as const;
const s = StyleSheet.create({
  fundo: { flex: 1, backgroundColor: cores.latte },
  foto: { position: 'absolute', left: 0, right: 0, top: 0, height: 200, overflow: 'hidden' },
  arte: { position: 'absolute', left: '-20%', width: '140%', top: -76, aspectRatio: 380 / 186 },
  folha: { flex: 1, marginTop: 150, backgroundColor: cores.latte, borderTopLeftRadius: 30, borderTopRightRadius: 30, width: '100%', maxWidth: 560, alignSelf: 'center' },
  alca: { width: 52, height: 5, borderRadius: 5, backgroundColor: '#d3b592', marginTop: 9, alignSelf: 'center' },
  lista: { padding: 16, paddingTop: 12, paddingBottom: 10, gap: 8 },
  cabeca: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingBottom: 6 },
  certo: { width: 58, height: 58, borderRadius: 29, backgroundColor: cores.chimarrao, alignItems: 'center', justifyContent: 'center' },
  cabecaTextos: { flex: 1 },
  confirmada: { fontFamily: 'DynaPuff_700Bold', fontSize: 24, lineHeight: 30, color: cores.espresso },
  corpo: texto,
  corpoMaior: { ...texto, fontSize: 17, lineHeight: 25 },
  meio: { textAlign: 'center' },
  linha: { minHeight: 48, borderRadius: 18, backgroundColor: '#f5e2cd', flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4, paddingLeft: 8, paddingRight: 14 },
  disco: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  divisa: { width: 2, height: 28, borderRadius: 2, backgroundColor: cores.divisoria },
  linhaTexto: { ...texto, flex: 1, lineHeight: 20 },
  linhaValor: { ...texto, fontFamily: 'Nunito_800ExtraBold' },
  total: { marginTop: 2, borderRadius: 20, backgroundColor: cores.manteiga, paddingHorizontal: 14, paddingVertical: 12, gap: 8 },
  totalLinha: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', columnGap: 8 },
  totalTexto: { fontFamily: 'DynaPuff_700Bold', fontSize: 22, lineHeight: 28, color: cores.espresso },
  totalNivel: { fontFamily: 'Nunito_700Bold', fontSize: 15, lineHeight: 21, color: cores.espresso },
  barra: { height: 13, borderRadius: 7, backgroundColor: cores.trilho, overflow: 'hidden' },
  cheia: { height: '100%', borderRadius: 7, backgroundColor: cores.mostarda },
  peFolha: { paddingHorizontal: 16, paddingTop: 8 },
  festa: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: 14, paddingHorizontal: 24, paddingBottom: 10 },
  medalha: { width: 168, height: 226 },
  subiu: { fontFamily: 'Nunito_800ExtraBold', fontSize: 20, lineHeight: 27, color: cores.espresso },
  nivel: { fontFamily: 'DynaPuff_700Bold', fontSize: 68, lineHeight: 80, color: cores.espresso, textAlign: 'center' },
  caixaXp: { width: '100%', maxWidth: 440, borderRadius: 22, backgroundColor: cores.creme, paddingHorizontal: 16, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  barraXp: { flex: 1, height: 16, borderRadius: 9, backgroundColor: cores.trilho, overflow: 'hidden' },
  cheiaXp: { height: '100%', borderRadius: 9, backgroundColor: cores.guaiba },
  xp: { fontFamily: 'Nunito_800ExtraBold', fontSize: 15, lineHeight: 21, color: cores.espresso },
  novo: { fontFamily: 'Nunito_800ExtraBold', fontSize: 19, lineHeight: 26, color: cores.espresso },
  emblema: { width: 300, height: 280 },
  emblemaNome: { fontFamily: 'DynaPuff_700Bold', fontSize: 36, lineHeight: 42, color: cores.espresso, textAlign: 'center', maxWidth: 300 },
  selo: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 18, lineHeight: 23, color: cores.espresso, backgroundColor: cores.mostarda, borderRadius: 18, overflow: 'hidden', paddingHorizontal: 13, paddingVertical: 6 },
  pe: { width: '100%', maxWidth: 480, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 10, gap: 6 },
});
