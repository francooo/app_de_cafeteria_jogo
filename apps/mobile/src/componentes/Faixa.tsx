import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useVisitas } from '../checkin/Visitas';
import { cores } from '../tema/tokens';
import { Icone, type NomeIcone } from './Icone';

type Props = { icone: NomeIcone; texto: string; acao?: string; rotulo?: string; aoTocar?: () => void };

export function Faixa({ icone, texto, acao, rotulo, aoTocar }: Props) {
  return (
    <View style={s.faixa} accessibilityLiveRegion="polite">
      <Icone nome={icone} tamanho={22} />
      <Text style={s.texto}>{texto}</Text>
      {acao && (
        <Pressable accessibilityRole="button" accessibilityLabel={rotulo ?? acao} onPress={aoTocar} style={({ pressed }) => [s.acao, pressed && s.tocada]}>
          <Text style={s.acaoTexto} maxFontSizeMultiplier={1.3}>{acao}</Text>
        </Pressable>
      )}
    </View>
  );
}

/** Uma faixa por vez, na ordem da tela 3. `senao` aparece quando não há nada sobre visitas. */
export function FaixaVisitas({ senao = null }: { senao?: ReactNode }) {
  const router = useRouter();
  const { semInternet, guardadas, respostas, enviar } = useVisitas();
  const [enviando, setEnviando] = useState(false);
  const n = guardadas.length;
  const quantas = n === 1 ? '1 visita guardada' : `${n} visitas guardadas`;
  if (semInternet) return <Faixa icone="semInternet" texto={n ? `Sem internet. ${quantas}` : 'Sem internet'} />;
  const resposta = respostas[0];
  if (resposta) {
    const valeu = resposta.tipo === 'confirmada';
    return <Faixa icone={valeu ? 'certo' : 'relogio'} texto={valeu ? `Visita confirmada · +${resposta.resultado.xpGanho} XP` : 'Uma visita guardada não valeu'} acao="Ver" rotulo="Ver visita enviada" aoTocar={() => router.push('/visita-enviada')} />;
  }
  if (n) {
    return (
      <Faixa
        icone="relogio" texto={`${quantas} para enviar`} acao={enviando ? '…' : 'Enviar'} rotulo="Enviar visita guardada"
        aoTocar={() => {
          setEnviando(true);
          void enviar().finally(() => setEnviando(false));
        }}
      />
    );
  }
  return senao;
}

const s = StyleSheet.create({
  faixa: {
    minHeight: 52, borderRadius: 26, backgroundColor: cores.creme, flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingLeft: 14, paddingRight: 4, paddingVertical: 4, boxShadow: '0 4px 12px rgba(59,36,22,0.25)',
  },
  texto: { flex: 1, fontFamily: 'Nunito_700Bold', fontSize: 15, lineHeight: 20, color: cores.espresso },
  acao: { minHeight: 44, borderRadius: 22, backgroundColor: cores.mostarda, justifyContent: 'center', paddingHorizontal: 14 },
  tocada: { transform: [{ scale: 0.965 }] },
  acaoTexto: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 15, lineHeight: 20, color: cores.espresso },
});
