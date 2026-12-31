import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { memo, useDeferredValue, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fotoDe } from '../../src/cafes/fotos';
import { useExplorar } from '../../src/cafes/Explorar';
import { enderecoDe, filtrar, ordenar, type Cafe } from '../../src/cafes/lista';
import { useAlturaBarra } from '../../src/componentes/BarraAbas';
import { BotaoContornado } from '../../src/componentes/BotaoContornado';
import { FaixaVisitas } from '../../src/componentes/Faixa';
import { FolhaBairros } from '../../src/componentes/FolhaBairros';
import { Certo, Icone, Pino } from '../../src/componentes/Icone';
import { Raios } from '../../src/componentes/Raios';
import { cores, raios } from '../../src/tema/tokens';

const ATALHOS = ['Bom Fim', 'Centro Histórico', 'Cidade Baixa', 'Moinhos de Vento'];

// Telas 5 e 7.
export default function TelaCafes() {
  const router = useRouter();
  const topo = Math.max(useSafeAreaInsets().top, 44);
  const barra = useAlturaBarra();
  const { cafes, visitados, bairro, setBairro } = useExplorar();
  const [busca, setBusca] = useState('');
  const [folha, setFolha] = useState(false);
  const rolagem = useRef<FlatList<Cafe>>(null);

  const ordenados = useMemo(() => ordenar(cafes), [cafes]);
  // A letra digitada aparece na hora; a lista vem logo atrás.
  const buscaCalma = useDeferredValue(busca);
  const lista = useMemo(() => filtrar(ordenados, buscaCalma, bairro), [ordenados, buscaCalma, bairro]);
  const conta = buscaCalma.trim()
    ? `${lista.length} ${lista.length === 1 ? 'resultado' : 'resultados'}`
    : `${lista.filter((c) => visitados.has(c.id)).length} de ${lista.length} visitados`;

  function escolher(b: string | null) {
    setBairro(b);
    setBusca('');
    setFolha(false);
    rolagem.current?.scrollToOffset({ offset: 0, animated: false });
  }

  const cabeca = (
    <View style={{ paddingTop: topo }}>
      <Image source={require('../../assets/cenarios/topo-orla.webp')} style={s.orla} accessible accessibilityLabel="Bah, Café! com a orla do Guaíba" />
      <View style={s.corpo}>
        <View style={s.tituloLinha}>
          <View>
            <Text style={s.titulo} accessibilityRole="header" maxFontSizeMultiplier={1.2}>Cafés</Text>
            <View style={s.raios}><Raios /></View>
          </View>
          <Text style={s.conta} accessibilityLiveRegion="polite">{conta}</Text>
        </View>
        <FaixaVisitas />
        <View style={s.busca}>
          <Icone nome="busca" tamanho={22} />
          <TextInput
            accessibilityLabel="Buscar café, rua ou bairro" placeholder="Nome, rua ou bairro" placeholderTextColor={cores.textoDica}
            value={busca} onChangeText={setBusca} style={s.campo} autoCorrect={false} returnKeyType="search" maxLength={60}
          />
          {busca !== '' && (
            <Pressable accessibilityRole="button" accessibilityLabel="Limpar busca" onPress={() => setBusca('')} style={s.limpar}>
              <Icone nome="fechar" tamanho={20} />
            </Pressable>
          )}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={s.fila} contentContainerStyle={s.filaConteudo}>
          <Pressable accessibilityRole="button" accessibilityHint="Escolher o bairro" onPress={() => setFolha(true)} style={[s.etiqueta, bairro !== null && s.etiquetaLigada]}>
            <Pino tamanho={18} cor={bairro ? cores.madeira : cores.mostardaFunda} />
            <Text style={s.etiquetaTexto}>{bairro ?? 'Bairros'}</Text>
            <Icone nome="setaBaixo" tamanho={16} />
          </Pressable>
          {bairro ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Limpar filtro" onPress={() => escolher(null)} style={s.etiqueta}>
              <Icone nome="fechar" tamanho={16} />
              <Text style={s.etiquetaTexto}>Limpar</Text>
            </Pressable>
          ) : ATALHOS.map((b) => (
            <Pressable key={b} accessibilityRole="button" onPress={() => escolher(b)} style={s.etiqueta}>
              <Text style={s.etiquetaTexto}>{b}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
    </View>
  );

  return (
    <View style={s.tela}>
      <FlatList
        ref={rolagem}
        data={lista}
        keyExtractor={(c) => c.id}
        renderItem={({ item }) => (
          <Linha cafe={item} visitado={visitados.has(item.id)} aoAbrir={(id) => router.push({ pathname: '/cafe/[id]', params: { id } })} />
        )}
        ListHeaderComponent={cabeca}
        ListEmptyComponent={
          <View style={s.vazio}>
            <Image source={require('../../assets/objetos/xicara.webp')} style={s.xicara} contentFit="contain" />
            <Text style={s.vazioTitulo} accessibilityRole="header">Bah, esse a{'\n'}gente não achou</Text>
            <Text style={s.vazioTexto}>Tente só um pedaço do{'\n'}nome, a rua ou o bairro.</Text>
            <BotaoContornado texto="Limpar busca" aoTocar={() => escolher(null)} />
          </View>
        }
        initialNumToRender={8}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={[s.conteudo, { paddingBottom: barra + 16 }]}
      />
      <FolhaBairros aberta={folha} aoFechar={() => setFolha(false)} aoEscolher={escolher} />
    </View>
  );
}

const Linha = memo(function Linha({ cafe, visitado, aoAbrir }: { cafe: Cafe; visitado: boolean; aoAbrir: (id: string) => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${cafe.nome}, ${enderecoDe(cafe)}, ${cafe.bairro}${visitado ? ', visitado' : ''}`}
      onPress={() => aoAbrir(cafe.id)}
      style={({ pressed }) => [s.item, pressed && s.tocado]}
    >
      <Image source={fotoDe(cafe.id)} style={s.foto} contentFit="cover" />
      <View style={s.itemTextos}>
        <Text style={s.nome} numberOfLines={2}>{cafe.nome}</Text>
        <Text style={s.apoio} numberOfLines={1}>{enderecoDe(cafe)}</Text>
        <View style={s.bairro}><Pino tamanho={14} /><Text style={s.apoio}>{cafe.bairro}</Text></View>
      </View>
      {visitado ? <Certo /> : <Icone nome="setaDireita" tamanho={20} />}
    </Pressable>
  );
}, (a, b) => a.cafe === b.cafe && a.visitado === b.visitado);

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.latte },
  conteudo: { width: '100%', maxWidth: 560, alignSelf: 'center' },
  orla: { width: '100%', aspectRatio: 390 / 109 },
  corpo: { paddingHorizontal: 16, marginTop: -4, gap: 12, paddingBottom: 12 },
  tituloLinha: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  titulo: { fontFamily: 'DynaPuff_700Bold', fontSize: 42, lineHeight: 46, color: cores.espresso },
  raios: { position: 'absolute', right: -36, top: -4 },
  conta: { fontFamily: 'Nunito_600SemiBold', fontSize: 15, lineHeight: 23, paddingBottom: 5, color: cores.espresso },
  busca: { minHeight: 52, borderRadius: 26, borderWidth: 2, borderColor: cores.contorno, backgroundColor: cores.creme, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 16, paddingRight: 4 },
  campo: { flex: 1, minWidth: 0, minHeight: 44, padding: 0, fontFamily: 'Nunito_600SemiBold', fontSize: 16, color: cores.espresso },
  limpar: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  fila: { marginHorizontal: -16 },
  filaConteudo: { gap: 8, paddingHorizontal: 16, paddingVertical: 2 },
  etiqueta: { minHeight: 44, borderRadius: 22, backgroundColor: cores.bege, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', gap: 7 },
  etiquetaLigada: { backgroundColor: '#f7cf5c' },
  etiquetaTexto: { fontFamily: 'Nunito_700Bold', fontSize: 15, lineHeight: 21, color: cores.espresso },
  item: {
    marginHorizontal: 16, marginBottom: 12, borderRadius: raios.raioCartao, backgroundColor: cores.creme, flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 8, paddingLeft: 8, paddingRight: 12, boxShadow: '0 2px 9px rgba(120,72,30,0.14)',
  },
  tocado: { transform: [{ scale: 0.98 }] },
  foto: { width: 72, height: 72, borderRadius: raios.raioFoto },
  itemTextos: { flex: 1, minWidth: 0, gap: 1 },
  nome: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 17, lineHeight: 21, color: cores.espresso },
  apoio: { fontFamily: 'Nunito_600SemiBold', fontSize: 14, lineHeight: 19, color: cores.espresso },
  bairro: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  vazio: { alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingTop: 12 },
  xicara: { width: 134, height: 134 },
  vazioTitulo: { fontFamily: 'DynaPuff_700Bold', fontSize: 26, lineHeight: 31, color: cores.espresso, textAlign: 'center' },
  vazioTexto: { fontFamily: 'Nunito_600SemiBold', fontSize: 16, lineHeight: 23, color: cores.espresso, textAlign: 'center' },
});
