import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { Cafe } from '../cafes/lista';
import { ErroApi, type MotivoProblema } from '../sessao/api';
import { useSessao } from '../sessao/Sessao';
import { cores } from '../tema/tokens';
import { BotaoPrincipal } from './BotaoPrincipal';
import { Folha } from './Folha';
import { MensagemErro } from './MensagemErro';

const MOTIVOS: { id: MotivoProblema; texto: string }[] = [
  { id: 'fechou', texto: 'Fechou de vez' },
  { id: 'mudou', texto: 'Mudou de endereço' },
  { id: 'dados_errados', texto: 'Nome ou bairro errado' },
  { id: 'nao_e_cafe', texto: 'Não é uma cafeteria' },
];

// Tela 48.
export function FolhaProblema({ cafe, aberta, aoFechar }: { cafe: Cafe; aberta: boolean; aoFechar: () => void }) {
  const { avisarProblema } = useSessao();
  const [motivo, setMotivo] = useState<MotivoProblema>('fechou');
  const [fase, setFase] = useState<'escolha' | 'enviando' | 'enviado'>('escolha');
  const [erro, setErro] = useState<string | null>(null);

  async function enviar() {
    setFase('enviando');
    setErro(null);
    try {
      await avisarProblema(cafe.id, motivo);
      setFase('enviado');
    } catch (e) {
      setFase('escolha');
      setErro(e instanceof ErroApi && e.status === 0
        ? 'Sem internet. Confira a conexão e tente de novo.'
        : 'Não deu para enviar. Tente de novo.');
    }
  }
  function fechar() {
    aoFechar();
    setErro(null);
    if (fase === 'enviado') setFase('escolha');
  }

  return (
    <Folha titulo={fase === 'enviado' ? 'Valeu pelo aviso!' : 'O que está errado?'} aberta={aberta} aoFechar={fechar}>
      <Text style={s.cafe}>{cafe.nome}</Text>
      {fase === 'enviado' ? (
        <>
          <Text style={s.texto} accessibilityLiveRegion="polite">Seu aviso foi registrado.</Text>
          <BotaoPrincipal texto="Fechar" aoTocar={fechar} />
        </>
      ) : (
        <ScrollView style={s.rola} contentContainerStyle={s.conteudo}>
          <View style={s.opcoes} accessibilityRole="radiogroup">
            {MOTIVOS.map(({ id, texto }) => {
              const ligado = id === motivo;
              return (
                <Pressable
                  key={id} accessibilityRole="radio" accessibilityState={{ checked: ligado }}
                  onPress={() => setMotivo(id)} style={[s.opcao, ligado && s.ligada]}
                >
                  <View style={[s.bola, ligado && s.bolaLigada]} />
                  <Text style={s.opcaoTexto}>{texto}</Text>
                </Pressable>
              );
            })}
          </View>
          <MensagemErro texto={erro} />
          <BotaoPrincipal texto={fase === 'enviando' ? 'Enviando…' : 'Enviar aviso'} desativado={fase === 'enviando'} aoTocar={() => void enviar()} />
        </ScrollView>
      )}
    </Folha>
  );
}

const s = StyleSheet.create({
  cafe: { marginTop: -8, fontFamily: 'Nunito_800ExtraBold', fontSize: 16, lineHeight: 23, color: cores.espresso },
  texto: { fontFamily: 'Nunito_600SemiBold', fontSize: 16, lineHeight: 23, color: cores.espresso },
  rola: { flexGrow: 0, flexShrink: 1 },
  conteudo: { gap: 14, paddingBottom: 10 },
  opcoes: { gap: 8 },
  opcao: { minHeight: 52, borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: cores.creme },
  ligada: { backgroundColor: cores.manteiga },
  bola: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: cores.contorno },
  bolaLigada: { borderWidth: 7, borderColor: cores.espresso, backgroundColor: cores.mostarda },
  opcaoTexto: { flex: 1, fontFamily: 'Nunito_700Bold', fontSize: 16, lineHeight: 23, color: cores.espresso },
});
