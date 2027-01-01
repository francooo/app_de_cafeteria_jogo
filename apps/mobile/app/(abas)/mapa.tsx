import { progressoNivel, xpDaVisita } from '@bah/regras';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useExplorar } from '../../src/cafes/Explorar';
import { milhar } from '../../src/checkin/regras';
import { useVisitas } from '../../src/checkin/Visitas';
import { useAlturaBarra } from '../../src/componentes/BarraAbas';
import { BotaoRedondo } from '../../src/componentes/BotaoRedondo';
import { Faixa, FaixaVisitas } from '../../src/componentes/Faixa';
import { FolhaBairros } from '../../src/componentes/FolhaBairros';
import { Icone, Pino, XicaraAvatar } from '../../src/componentes/Icone';
import { useLocalizacao } from '../../src/localizacao/useLocalizacao';
import { FORA_DO_FILTRO, POR_VISITAR, VISITADO } from '../../src/mapa/aglomeracao';
import { BalaoCafe } from '../../src/mapa/BalaoCafe';
import { CENTRAL, LIMITES, alvoDoBairro, alvoDoCafe, paraMundo } from '../../src/mapa/geometria';
import { Mapa } from '../../src/mapa/Mapa';
import { useCamera } from '../../src/mapa/useCamera';
import { CartaoMissaoMapa } from '../../src/progresso/CartaoMissaoMapa';
import { useSessao } from '../../src/sessao/Sessao';
import { cores } from '../../src/tema/tokens';

// Telas 3, 4 e 22.
export default function TelaMapa() {
  const router = useRouter();
  const topo = Math.max(useSafeAreaInsets().top, 44) + 4;
  const barra = useAlturaBarra();
  const camera = useCamera();
  const { cafes, visitados, bairro, setBairro, selecionado, setSelecionado, pedido } = useExplorar();
  const { desligada, posicao, ligar } = useLocalizacao(useCallback(() => router.push('/localizacao'), [router]));
  const { progresso, hoje, lider } = useVisitas();
  const [folha, setFolha] = useState(false);
  /** Cresce com a letra do sistema: o crédito e os controles ficam sempre acima dele. */
  const [cartao, setCartao] = useState(82);

  const marcas = useMemo(() => cafes.map((c) => ({
    ...paraMundo(c.longitude, c.latitude),
    tipo: visitados.has(c.id) ? VISITADO : bairro && c.bairro !== bairro ? FORA_DO_FILTRO : POR_VISITAR,
  })), [cafes, visitados, bairro]);
  const indice = selecionado ? cafes.findIndex((c) => c.id === selecionado) : -1;
  const cafe = cafes[indice];
  const { base, bonus } = xpDaVisita(!cafe || !visitados.has(cafe.id), cafe?.bairro === lider);
  const feitoHoje = cafe !== undefined && progresso.visitas.some((v) => v.cafeId === cafe.id && v.dia === hoje);
  const doBairro = useMemo(() => (bairro ? cafes.filter((c) => c.bairro === bairro) : cafes), [cafes, bairro]);
  const visitadosAqui = doBairro.filter((c) => visitados.has(c.id)).length;

  // A câmera segue o que mudou: um café escolhido, senão o filtro. Desmarcar o café não mexe nela.
  const antes = useRef({ selecionado, bairro, pedido });
  useEffect(() => {
    const a = antes.current;
    antes.current = { selecionado, bairro, pedido };
    if (cafe && (a.selecionado !== selecionado || a.pedido !== pedido)) {
      camera.voar(alvoDoCafe(paraMundo(cafe.longitude, cafe.latitude), camera.zoomAtual()));
    } else if (a.bairro !== bairro) {
      camera.voar(bairro ? alvoDoBairro(bairro, doBairro.map((c) => paraMundo(c.longitude, c.latitude))) : CENTRAL);
    }
  }, [selecionado, bairro, pedido, cafe, doBairro, camera]);

  const aoTocar = useCallback((alvo: { cafe: number } | { bairro: string } | null) => {
    if (!alvo) setSelecionado(null);
    else if ('cafe' in alvo) setSelecionado(cafes[alvo.cafe]!.id);
    else setBairro(alvo.bairro);
  }, [cafes, setSelecionado, setBairro]);

  const perto = posicao && posicao.x > LIMITES.xMin && posicao.x < LIMITES.xMax && posicao.y > LIMITES.yMin && posicao.y < LIMITES.yMax;
  function centralizar() {
    setSelecionado(null);
    camera.voar(perto ? { ...posicao, z: Math.max(CENTRAL.z, camera.zoomAtual()) } : CENTRAL);
  }

  return (
    <View style={s.tela}>
      <Mapa camera={camera} marcas={marcas} selecionado={indice} bairro={bairro} lider={lider} posicao={posicao} aoTocar={aoTocar} />
      {cafe && (
        <BalaoCafe
          cafe={cafe} selo={feitoHoje ? 'Feito hoje' : `+${base + bonus} XP`} camera={camera}
          aoAbrir={() => router.push({ pathname: '/cafe/[id]', params: { id: cafe.id } })}
        />
      )}
      <LinearGradient
        colors={[cores.latte, cores.latte, 'rgba(250,235,220,0)']} locations={[0, 0.58, 1]}
        style={[s.nevoa, { height: topo + 120 }]} pointerEvents="none"
      />

      <View style={[s.sobre, { top: topo }]} pointerEvents="box-none">
        <View style={s.linha} pointerEvents="box-none">
          <Image source={require('../../assets/marca/logo.webp')} style={s.logo} accessible accessibilityLabel="Bah, Café!" />
          <CartaoPerfil aoTocar={() => router.push('/perfil')} />
        </View>
        <View style={s.linha} pointerEvents="box-none">
          <Pressable
            accessibilityRole="button" accessibilityHint="Escolher o bairro" onPress={() => setFolha(true)}
            style={({ pressed }) => [s.pilula, s.sombra, pressed && s.tocado]}
          >
            <Pino cor={cores.mostardaFunda} />
            <Text style={s.pilulaNome} numberOfLines={1} maxFontSizeMultiplier={1.2}>{bairro ?? 'Porto Alegre'}</Text>
            <Text style={s.pilulaConta} maxFontSizeMultiplier={1.2}>{doBairro.length ? `${visitadosAqui}/${doBairro.length} visitados` : 'nenhum café'}</Text>
            <Icone nome="setaBaixo" tamanho={18} />
          </Pressable>
          {bairro && <BotaoRedondo icone="fechar" rotulo="Limpar filtro" tamanho={20} aoTocar={() => setBairro(null)} estilo={s.sombra} />}
        </View>
        <FaixaVisitas senao={desligada
          ? <Faixa icone="centralizar" texto="Localização desligada" acao="Ligar" rotulo="Ligar localização" aoTocar={() => void ligar()} />
          : null} />
      </View>

      <View style={[s.controles, { bottom: barra + cartao + 54 }]} pointerEvents="box-none">
        <BotaoRedondo icone="centralizar" rotulo="Centralizar" aoTocar={centralizar} estilo={s.sombraForte} />
        <View style={[s.zoom, s.sombraForte]}>
          <BotaoRedondo icone="mais" rotulo="Aproximar" aoTocar={() => camera.zoomPor(1.6)} />
          <View style={s.divisa} />
          <BotaoRedondo icone="menos" rotulo="Afastar" aoTocar={() => camera.zoomPor(1 / 1.6)} />
        </View>
      </View>
      {/* Crédito obrigatório pela licença dos dados. */}
      <Text style={[s.credito, { bottom: barra + cartao + 18 }]} maxFontSizeMultiplier={1.2}>© OpenStreetMap · Overture Maps</Text>

      <CartaoMissaoMapa estilo={{ bottom: barra + 8 }} aoMedir={setCartao} aoTocar={() => router.navigate('/missoes')} />

      <FolhaBairros aberta={folha} aoFechar={() => setFolha(false)} aoEscolher={(b) => { setBairro(b); setFolha(false); }} />
    </View>
  );
}

function CartaoPerfil({ aoTocar }: { aoTocar: () => void }) {
  const { eu } = useSessao();
  if (!eu) return null;
  const { nivel, xp, proximo, fracao } = progressoNivel(eu.xp);
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={`Ver perfil. ${eu.nome}, nível ${nivel}, ${xp} de ${proximo} XP`}
      onPress={aoTocar} style={({ pressed }) => [s.perfil, s.sombra, pressed && s.tocado]}
    >
      <View style={s.disco}><XicaraAvatar /></View>
      <View style={s.perfilTextos}>
        <Text style={s.perfilNivel} numberOfLines={1} maxFontSizeMultiplier={1.1}><Text style={s.perfilNome}>{eu.nome}</Text> · Nível {nivel}</Text>
        <View style={s.barraXp}>
          <View style={[s.cheia, { width: `${fracao * 100}%` }]} />
          <Text style={s.xp} maxFontSizeMultiplier={1}>{milhar(xp)}/{milhar(proximo)} XP</Text>
        </View>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.agua, overflow: 'hidden' },
  nevoa: { position: 'absolute', left: 0, right: 0, top: 0 },
  sobre: { position: 'absolute', left: 14, right: 14, gap: 8 },
  linha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, minHeight: 48 },
  sombra: { boxShadow: '0 4px 12px rgba(59,36,22,0.25)' },
  sombraForte: { boxShadow: '0 4px 12px rgba(59,36,22,0.3)' },
  tocado: { transform: [{ scale: 0.965 }] },
  logo: { width: 122, height: 63 },
  perfil: { width: 206, height: 58, borderRadius: 29, backgroundColor: cores.creme, flexDirection: 'row', alignItems: 'center', gap: 9, paddingLeft: 5, paddingRight: 14 },
  disco: { width: 48, height: 48, borderRadius: 24, borderWidth: 4, borderColor: cores.mostarda, backgroundColor: cores.espresso, alignItems: 'center', justifyContent: 'center' },
  perfilTextos: { flex: 1, gap: 3 },
  perfilNivel: { fontFamily: 'Nunito_600SemiBold', fontSize: 14, lineHeight: 18, color: cores.espresso },
  perfilNome: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 16 },
  barraXp: { height: 19, borderRadius: 10, backgroundColor: '#dcc3a2', overflow: 'hidden' },
  cheia: { position: 'absolute', left: 0, top: 0, bottom: 0, minWidth: 92, borderRadius: 10, backgroundColor: cores.guaiba },
  xp: { width: 92, textAlign: 'center', fontFamily: 'Nunito_800ExtraBold', fontSize: 12.5, lineHeight: 19, color: '#ffffff' },
  pilula: { flexShrink: 1, height: 46, borderRadius: 23, backgroundColor: cores.creme, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 12, paddingRight: 14 },
  pilulaNome: { flexShrink: 1, fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 16, lineHeight: 22, color: cores.espresso },
  pilulaConta: { fontFamily: 'Nunito_600SemiBold', fontSize: 14.5, lineHeight: 20, color: cores.espresso },
  controles: { position: 'absolute', right: 14, gap: 10 },
  zoom: { width: 48, borderRadius: 24, backgroundColor: cores.creme },
  divisa: { height: 2, marginHorizontal: 10, backgroundColor: '#dcc3a2' },
  credito: { position: 'absolute', left: 14, fontFamily: 'Nunito_600SemiBold', fontSize: 12, lineHeight: 18, color: cores.espresso, backgroundColor: 'rgba(253,243,232,0.92)', borderRadius: 10, overflow: 'hidden', paddingHorizontal: 9, paddingVertical: 1 },
});
