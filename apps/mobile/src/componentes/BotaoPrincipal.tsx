import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { cores, raios as cantos, textos } from '../tema/tokens';
import { Raios } from './Raios';

type Props = { texto: string; aoTocar: () => void; raios?: boolean; desativado?: boolean; escuro?: boolean; perigo?: boolean };

/** Botão principal: um por tela. A aresta é uma faixa de 5 atrás do degradê. */
export function BotaoPrincipal({ texto, aoTocar, raios = false, desativado = false, escuro = false, perigo = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: desativado }}
      disabled={desativado}
      onPress={aoTocar}
      style={({ pressed }) => [s.base, desativado ? s.apagado : s.ativo, escuro && s.escuro, perigo && !desativado && s.perigo, pressed && s.tocado]}
    >
      {!desativado && <LinearGradient colors={perigo ? [cores.coralBotao, cores.coralBotao] : escuro ? [cores.espresso, cores.espresso] : ['#f9c024', '#f2b005']} style={s.face} />}
      <Text style={[s.texto, desativado && s.textoApagado, (escuro || (perigo && !desativado)) && s.textoEscuro]}>{texto}</Text>
      {raios && (
        <View style={s.raios}>
          <Raios largura={26} cor={cores.cremeClaro} />
        </View>
      )}
    </Pressable>
  );
}

const s = StyleSheet.create({
  base: { minHeight: 58, borderRadius: cantos.raioFolha, justifyContent: 'center', paddingHorizontal: 44, paddingVertical: 8 },
  ativo: { backgroundColor: cores.mostardaFunda, boxShadow: '0 4px 10px rgba(120,72,30,0.22)' },
  apagado: { backgroundColor: '#e8d2b8' },
  escuro: { backgroundColor: '#1f120a' },
  perigo: { backgroundColor: cores.coralFundo },
  tocado: { transform: [{ scale: 0.965 }] },
  face: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 5, borderRadius: cantos.raioFolha },
  texto: { ...textos.botao, color: cores.espresso, textAlign: 'center' },
  textoEscuro: { color: cores.cremeClaro },
  textoApagado: { color: '#5b4030' },
  raios: { position: 'absolute', right: 26, top: 6 },
});
