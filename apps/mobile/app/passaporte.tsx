import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useExplorar } from '../src/cafes/Explorar';
import { contarBairros } from '../src/cafes/lista';
import { useVisitas } from '../src/checkin/Visitas';
import { FLAMULAS, type Time } from '../src/componentes/Flamulas';
import { Pino } from '../src/componentes/Icone';
import { TelaInterna } from '../src/componentes/TelaInterna';
import { passaporte } from '../src/progresso/regras';
import { cores, raios } from '../src/tema/tokens';

// Tela 46.
export default function Passaporte() {
  const router = useRouter();
  const letraGrande = useWindowDimensions().fontScale > 1.15;
  const { cafes, setBairro } = useExplorar();
  const { progresso } = useVisitas();
  const bairros = useMemo(() => passaporte(progresso, contarBairros(cafes)), [progresso, cafes]);
  const visitados = bairros.filter((b) => b.visitados > 0).length;

  return (
    <TelaInterna titulo="Passaporte POA">
      <View style={s.capa} accessible accessibilityLabel={`${visitados} de ${bairros.length} bairros`}>
        <Image source={require('../assets/cenarios/passaporte-poa.webp')} style={s.mapa} contentFit="contain" />
        <Text style={s.numero} maxFontSizeMultiplier={1.2}>{visitados}</Text>
        <Text style={s.texto}>de {bairros.length}{'\n'}bairros</Text>
      </View>
      <View style={s.grade}>
        {bairros.map((b) => {
          const flamula = FLAMULAS[b.nome as Time] as number | undefined;
          const foi = b.visitados > 0;
          const conta = foi ? `${b.visitados} de ${b.quantidade}` : `${b.quantidade} ${b.quantidade === 1 ? 'café' : 'cafés'}`;
          return (
            <Pressable
              key={b.nome} accessibilityRole="button" accessibilityLabel={`${b.nome}, ${foi ? `${conta} visitados` : `${conta}, por visitar`}. Ver no mapa`}
              onPress={() => { setBairro(b.nome); router.dismissTo('/mapa'); }}
              style={({ pressed }) => [s.cartao, letraGrande && s.largo, foi && s.visitado, pressed && s.tocado]}
            >
              {flamula ? <Image source={flamula} style={[s.flamula, !foi && s.apagada]} contentFit="contain" /> : (
                <View style={[s.selo, foi && s.seloVisitado]}><Pino tamanho={19} cor={foi ? cores.mostardaFunda : cores.madeira} /></View>
              )}
              <View style={s.textos}>
                <Text style={s.nome}>{b.nome}</Text>
                <Text style={s.conta}>{conta}</Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </TelaInterna>
  );
}

const s = StyleSheet.create({
  capa: { minHeight: 116, borderRadius: raios.raioCartao, backgroundColor: '#f5dfc1', overflow: 'hidden', paddingHorizontal: 16, paddingVertical: 12, justifyContent: 'center' },
  mapa: { position: 'absolute', right: -4, top: 14, width: 226, height: 84 },
  numero: { fontFamily: 'DynaPuff_700Bold', fontSize: 40, lineHeight: 46, color: cores.espresso },
  texto: { fontFamily: 'Nunito_700Bold', fontSize: 16, lineHeight: 19, color: cores.espresso },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cartao: { flexGrow: 1, flexBasis: '45%', maxWidth: '48.7%', minHeight: 66, borderRadius: 20, borderWidth: 3, borderColor: '#f8e6d2', backgroundColor: '#f8e6d2', padding: 5, flexDirection: 'row', alignItems: 'center', gap: 5 },
  largo: { flexBasis: '100%', maxWidth: '100%' },
  visitado: { borderColor: cores.mostarda, backgroundColor: '#fdf0d2' },
  tocado: { transform: [{ scale: 0.98 }] },
  flamula: { width: 35, height: 42 },
  apagada: { opacity: 0.45 },
  selo: { width: 35, height: 35, borderRadius: 18, borderWidth: 2.5, borderStyle: 'dashed', borderColor: cores.contorno, alignItems: 'center', justifyContent: 'center' },
  seloVisitado: { borderStyle: 'solid', borderColor: cores.mostarda },
  textos: { flex: 1 },
  nome: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 13.5, lineHeight: 17, letterSpacing: -0.2, color: cores.espresso },
  conta: { fontFamily: 'Nunito_600SemiBold', fontSize: 14, lineHeight: 19, color: cores.espresso },
});
