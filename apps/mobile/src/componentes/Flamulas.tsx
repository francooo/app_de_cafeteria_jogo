import { BAIRROS_BATALHA } from '@bah/regras';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { cores } from '../tema/tokens';
import { Icone } from './Icone';

export type Time = (typeof BAIRROS_BATALHA)[number];

export const FLAMULAS: Record<Time, number> = {
  'Bom Fim': require('../../assets/flamulas/bom-fim.webp'),
  'Cidade Baixa': require('../../assets/flamulas/cidade-baixa.webp'),
  'Centro Histórico': require('../../assets/flamulas/centro-historico.webp'),
  'Moinhos de Vento': require('../../assets/flamulas/moinhos-de-vento.webp'),
  Auxiliadora: require('../../assets/flamulas/auxiliadora.webp'),
  'Rio Branco': require('../../assets/flamulas/rio-branco.webp'),
  'Menino Deus': require('../../assets/flamulas/menino-deus.webp'),
  'São Geraldo': require('../../assets/flamulas/sao-geraldo.webp'),
};

const LINHAS = [BAIRROS_BATALHA.slice(0, 4), BAIRROS_BATALHA.slice(4)];

export function Flamulas({ escolhido, aoEscolher }: { escolhido: Time | null; aoEscolher: (t: Time) => void }) {
  // Em telas estreitas, "Auxiliadora" não cabe em 14 e quebraria no meio da palavra.
  const estreita = useWindowDimensions().width < 380;
  return (
    <View style={s.grade} accessibilityRole="radiogroup" accessibilityLabel="Bairro">
      {LINHAS.map((linha) => (
        <View key={linha[0]} style={s.linha}>
          {linha.map((time) => {
            const ligado = time === escolhido;
            return (
              <Pressable
                key={time}
                accessibilityRole="radio"
                accessibilityLabel={time}
                accessibilityState={{ checked: ligado }}
                onPress={() => aoEscolher(time)}
                style={({ pressed }) => [s.bloco, ligado && s.ligado, pressed && s.tocado]}
              >
                <Image source={FLAMULAS[time]} style={s.flamula} contentFit="contain" />
                <View style={s.nomeCaixa}>
                  <Text style={[s.nome, estreita && s.nomeMenor]} maxFontSizeMultiplier={1}>{time}</Text>
                </View>
                {ligado && <View style={s.certo}><Icone nome="certo" tamanho={18} cor={cores.cremeClaro} /></View>}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  grade: { width: '100%', gap: 8 },
  linha: { flexDirection: 'row', gap: 8 },
  bloco: {
    flex: 1, minHeight: 104, borderRadius: 18, backgroundColor: '#f5e2cd', alignItems: 'center',
    justifyContent: 'space-between', gap: 5, paddingTop: 9, paddingBottom: 8, paddingHorizontal: 1,
  },
  ligado: { backgroundColor: '#fdf0d2', boxShadow: `inset 0 0 0 3.5px ${cores.coral}` },
  tocado: { transform: [{ scale: 0.965 }] },
  flamula: { width: 56, height: 56 },
  nomeCaixa: { minHeight: 32, justifyContent: 'center' },
  nome: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 14, lineHeight: 16, color: cores.espresso, textAlign: 'center' },
  nomeMenor: { fontSize: 12.5 },
  certo: {
    position: 'absolute', right: -5, top: -7, width: 28, height: 28, borderRadius: 14, backgroundColor: cores.coral,
    alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 0 2.5px ${cores.latte}`,
  },
});
