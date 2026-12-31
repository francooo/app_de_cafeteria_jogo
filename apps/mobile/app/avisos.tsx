import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BotaoRedondo } from '../src/componentes/BotaoRedondo';
import { BotaoTexto } from '../src/componentes/BotaoTexto';
import { TelaInterna } from '../src/componentes/TelaInterna';
import { EMBLEMA_GANHO, FOTO_MISSAO } from '../src/progresso/imagens';
import { haQuanto } from '../src/progresso/regras';
import { useAvisos } from '../src/progresso/useAvisos';
import { cores } from '../src/tema/tokens';

const BANDEIRA: number = require('../assets/batalha/bandeira-coral.webp');

// Tela 42.
export default function Avisos() {
  const router = useRouter();
  const { avisos, novos, marcar } = useAvisos();
  const agora = Date.now();
  return (
    <TelaInterna titulo="Avisos" direita={<BotaoRedondo icone="ajustes" rotulo="Ajustar avisos" estilo={s.quadrado} aoTocar={() => router.push('/configuracoes')} />}>
      {avisos.length === 0 && (
        <View style={s.vazio}>
          <Image source={require('../assets/objetos/xicara.webp')} style={s.xicara} contentFit="contain" />
          <Text style={s.vazioTitulo}>Nada por aqui</Text>
        </View>
      )}
      {avisos.map((a) => (
        <Pressable
          key={a.id} accessibilityRole="button" accessibilityLabel={`${a.lido ? '' : 'Novo. '}${a.titulo}, ${haQuanto(a.em, agora)}`}
          onPress={() => {
            marcar([a.id]);
            if (a.tipo === 'missoes') router.dismissTo('/missoes');
            else router.push(a.tipo === 'emblema' ? '/emblemas' : '/resultado');
          }}
          style={({ pressed }) => [s.aviso, !a.lido && s.novo, pressed && s.tocado]}
        >
          <Image
            source={a.tipo === 'emblema' ? EMBLEMA_GANHO[a.emblema!] : a.tipo === 'missoes' ? FOTO_MISSAO.rota : BANDEIRA}
            style={s.figura} contentFit={a.tipo === 'missoes' ? 'cover' : 'contain'}
          />
          <View style={s.textos}>
            <Text style={s.titulo}>{a.titulo}</Text>
            <Text style={s.quando}>{haQuanto(a.em, agora)}</Text>
          </View>
          {!a.lido && <View style={s.ponto} />}
        </Pressable>
      ))}
      {novos && <BotaoTexto texto="Marcar tudo como lido" aoTocar={() => marcar(avisos.map((a) => a.id))} />}
    </TelaInterna>
  );
}

const s = StyleSheet.create({
  quadrado: { borderRadius: 16, boxShadow: '0 4px 12px rgba(59,36,22,0.3)' },
  aviso: { borderRadius: 20, backgroundColor: cores.creme, padding: 10, paddingRight: 14, flexDirection: 'row', alignItems: 'center', gap: 12 },
  novo: { backgroundColor: cores.manteiga },
  tocado: { transform: [{ scale: 0.98 }] },
  figura: { width: 52, height: 52, borderRadius: 14 },
  textos: { flex: 1 },
  titulo: { fontFamily: 'Nunito_800ExtraBold', fontSize: 16, lineHeight: 21, color: cores.espresso },
  quando: { fontFamily: 'Nunito_600SemiBold', fontSize: 14, lineHeight: 19, color: cores.espresso },
  ponto: { width: 12, height: 12, borderRadius: 6, backgroundColor: cores.coral },
  vazio: { alignItems: 'center', gap: 10, paddingTop: 60 },
  xicara: { width: 134, height: 134 },
  vazioTitulo: { fontFamily: 'DynaPuff_700Bold', fontSize: 26, lineHeight: 32, color: cores.espresso },
});
