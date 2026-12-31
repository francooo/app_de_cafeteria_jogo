import { EMBLEMAS, type Emblema } from '@bah/regras';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useVisitas } from '../src/checkin/Visitas';
import { BarraAbas, useAlturaBarra } from '../src/componentes/BarraAbas';
import { BarraProgresso } from '../src/componentes/BarraProgresso';
import { BotaoPrincipal } from '../src/componentes/BotaoPrincipal';
import { Raios } from '../src/componentes/Raios';
import { CartaoEmblema, FolhaEmblema } from '../src/progresso/CartaoEmblema';
import { useAtualizar } from '../src/progresso/useAtualizar';
import { cores, raios } from '../src/tema/tokens';

const PARES = Array.from({ length: Math.ceil(EMBLEMAS.length / 2) }, (_, i) => EMBLEMAS.slice(i * 2, i * 2 + 2));

// Telas 13, 14 e 53.
export default function TelaEmblemas() {
  const router = useRouter();
  const topo = Math.max(useSafeAreaInsets().top, 44);
  const barra = useAlturaBarra();
  const { progresso } = useVisitas();
  const [aberto, setAberto] = useState<Emblema | null>(null);
  useAtualizar();
  const n = EMBLEMAS.filter((e) => progresso.emblemas.includes(e.id)).length;

  return (
    <View style={s.tela}>
      <ScrollView contentContainerStyle={{ paddingTop: topo, paddingBottom: barra + 16 }}>
        <Image source={require('../assets/cenarios/topo-orla.webp')} style={s.orla} accessible accessibilityLabel="Bah, Café! com a orla do Guaíba" />
        <View style={s.corpo}>
          <View style={s.cabeca}>
            <View style={s.tituloCaixa}>
              <Text style={s.titulo} accessibilityRole="header" maxFontSizeMultiplier={1.15}>Emblemas</Text>
              <View style={s.raios}><Raios /></View>
            </View>
            <View style={s.conta}>
              <Text style={s.texto}>{n} de {EMBLEMAS.length} conquistados</Text>
              <BarraProgresso fracao={n / EMBLEMAS.length} />
            </View>
          </View>
          {n === 0 && (
            <View style={s.primeiro}>
              <Text style={s.primeiroTitulo}>O primeiro está a um gole</Text>
              <Text style={s.texto}>Faça um check-in em qualquer café e ganhe o Primeiro gole.</Text>
              <BotaoPrincipal texto="Escolher um café" aoTocar={() => router.dismissTo('/mapa')} />
            </View>
          )}
          {PARES.map((par) => (
            <View key={par[0]!.id} style={s.par}>{par.map((e) => <CartaoEmblema key={e.id} emblema={e} aoTocar={() => setAberto(e)} />)}</View>
          ))}
        </View>
      </ScrollView>
      <BarraAbas ativa={null} aoTocar={(aba) => router.dismissTo(`/${aba}`)} />
      <FolhaEmblema emblema={aberto} aoFechar={() => setAberto(null)} />
    </View>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.latte },
  orla: { width: '100%', maxWidth: 560, alignSelf: 'center', aspectRatio: 390 / 109 },
  corpo: { paddingHorizontal: 12, marginTop: -6, gap: 10, width: '100%', maxWidth: 560, alignSelf: 'center' },
  cabeca: { paddingHorizontal: 4 },
  tituloCaixa: { alignSelf: 'flex-start' },
  titulo: { fontFamily: 'DynaPuff_700Bold', fontSize: 44, lineHeight: 50, color: cores.espresso },
  raios: { position: 'absolute', right: -40, top: -2 },
  conta: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  texto: { fontFamily: 'Nunito_600SemiBold', fontSize: 16, lineHeight: 23, color: cores.espresso },
  primeiro: { borderWidth: 3, borderColor: cores.mostarda, borderRadius: raios.raioCartao, backgroundColor: '#fdf0d2', padding: 14, gap: 10 },
  primeiroTitulo: { fontFamily: 'DynaPuff_700Bold', fontSize: 23, lineHeight: 29, color: cores.espresso },
  par: { flexDirection: 'row', gap: 10 },
});
