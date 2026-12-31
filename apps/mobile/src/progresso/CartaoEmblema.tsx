import { XP_EMBLEMA, progressoEmblema, type Emblema } from '@bah/regras';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { useExplorar } from '../cafes/Explorar';
import { comoGanhou } from '../checkin/regras';
import { useVisitas } from '../checkin/Visitas';
import { BarraProgresso } from '../componentes/BarraProgresso';
import { BotaoPrincipal } from '../componentes/BotaoPrincipal';
import { Folha } from '../componentes/Folha';
import { Certo, Icone } from '../componentes/Icone';
import { cores, raios } from '../tema/tokens';
import { FolhaCompartilhar } from './FolhaCompartilhar';
import { EMBLEMA_FECHADO, EMBLEMA_GANHO } from './imagens';
import { DICAS } from './regras';

export function CartaoEmblema({ emblema: e, aoTocar }: { emblema: Emblema; aoTocar: () => void }) {
  const { progresso } = useVisitas();
  const ganho = progresso.emblemas.includes(e.id);
  const feito = progressoEmblema(e, progresso.visitas);
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={`${e.nome}, ${ganho ? 'conquistado' : `${feito} de ${e.alvo}`}`}
      onPress={aoTocar} style={({ pressed }) => [s.cartao, pressed && s.tocado]}
    >
      <Image source={(ganho ? EMBLEMA_GANHO : EMBLEMA_FECHADO)[e.id]} style={s.medalha} contentFit="contain" />
      <View style={s.nomeCaixa}><Text style={s.nome} maxFontSizeMultiplier={1.3}>{e.nome}</Text></View>
      {ganho ? (
        <>
          <View style={s.certo}><Certo tamanho={26} /></View>
          <Text style={s.xp} maxFontSizeMultiplier={1.3}>+{XP_EMBLEMA} XP</Text>
        </>
      ) : (
        <View style={s.barra}><BarraProgresso fracao={feito / e.alvo} altura={10} /><Text style={s.conta}>{feito}/{e.alvo}</Text></View>
      )}
    </Pressable>
  );
}

// Tela 14.
export function FolhaEmblema({ emblema: e, aoFechar }: { emblema: Emblema | null; aoFechar: () => void }) {
  const router = useRouter();
  const { setBairro } = useExplorar();
  const { progresso } = useVisitas();
  const [compartilhando, setCompartilhando] = useState<Emblema | null>(null);
  const ganho = e !== null && progresso.emblemas.includes(e.id);
  const feito = e ? progressoEmblema(e, progresso.visitas) : 0;
  const dica = e ? DICAS[e.id] : undefined;
  return (
    <>
      <Folha titulo={e?.nome ?? ''} aberta={e !== null} aoFechar={aoFechar}>
        {e && (
          <ScrollView style={s.rola} contentContainerStyle={s.detalhe}>
            <Animated.View entering={ZoomIn.springify().damping(12)}>
              <Image source={(ganho ? EMBLEMA_GANHO : EMBLEMA_FECHADO)[e.id]} style={s.grande} contentFit="contain" />
            </Animated.View>
            <Text style={s.regra}>{ganho ? comoGanhou(e.id) : dica?.como}</Text>
            {ganho ? (
              <View style={s.conquistado}><Icone nome="certo" tamanho={20} cor={cores.cremeClaro} /><Text style={s.conquistadoTexto}>Conquistado! +{XP_EMBLEMA} XP</Text></View>
            ) : (
              <View style={s.barraGrande}><BarraProgresso fracao={feito / e.alvo} altura={16} /><Text style={s.contaGrande}>{feito}/{e.alvo}</Text></View>
            )}
            <View style={s.botao}>
              <BotaoPrincipal
                texto={ganho ? 'Compartilhar' : dica?.bairro ? 'Ver cafés do bairro' : 'Procurar um café'}
                aoTocar={() => {
                  aoFechar();
                  if (ganho) return setCompartilhando(e);
                  setBairro(dica?.bairro ?? null);
                  router.dismissTo('/cafes');
                }}
              />
            </View>
          </ScrollView>
        )}
      </Folha>
      <FolhaCompartilhar
        aberta={compartilhando !== null} aoFechar={() => setCompartilhando(null)} imagem={EMBLEMA_GANHO[compartilhando?.id ?? 'gole']!}
        titulo={compartilhando?.nome ?? ''} texto="Emblema conquistado no Bah, Café!"
      />
    </>
  );
}

const s = StyleSheet.create({
  cartao: { flex: 1, borderRadius: raios.raioCartao, backgroundColor: cores.creme, paddingTop: 10, paddingHorizontal: 8, paddingBottom: 12, alignItems: 'center', gap: 6, boxShadow: '0 2px 9px rgba(120,72,30,0.14)' },
  tocado: { transform: [{ scale: 0.98 }] },
  medalha: { width: 130, height: 108 },
  nomeCaixa: { minHeight: 40, justifyContent: 'center' },
  nome: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 16, lineHeight: 19, color: cores.espresso, textAlign: 'center' },
  certo: { position: 'absolute', right: 9, top: 9 },
  xp: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 14, lineHeight: 20, color: cores.espresso, backgroundColor: cores.mostarda, borderRadius: 13, overflow: 'hidden', paddingHorizontal: 12, paddingVertical: 3 },
  barra: { width: '100%', minHeight: 26, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 6 },
  conta: { fontFamily: 'Nunito_800ExtraBold', fontSize: 14, lineHeight: 19, color: cores.espresso },
  rola: { flexGrow: 0, flexShrink: 1 },
  detalhe: { alignItems: 'center', gap: 14, paddingBottom: 10 },
  grande: { width: 260, height: 220 },
  regra: { fontFamily: 'Nunito_600SemiBold', fontSize: 18, lineHeight: 25, color: cores.espresso, textAlign: 'center' },
  conquistado: { borderRadius: 18, minHeight: 36, backgroundColor: cores.chimarrao, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 7 },
  conquistadoTexto: { fontFamily: 'Nunito_800ExtraBold', fontSize: 16, lineHeight: 22, color: cores.cremeClaro },
  barraGrande: { width: '100%', flexDirection: 'row', alignItems: 'center', gap: 12 },
  contaGrande: { fontFamily: 'Nunito_800ExtraBold', fontSize: 16, lineHeight: 22, color: cores.espresso },
  botao: { width: '100%' },
});
