import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { AVATARES, AvatarGrande, avatarDe, type IdAvatar } from '../src/componentes/Avatar';
import { BotaoPrincipal } from '../src/componentes/BotaoPrincipal';
import { FLAMULAS, type Time } from '../src/componentes/Flamulas';
import { MensagemErro } from '../src/componentes/MensagemErro';
import { TelaInterna } from '../src/componentes/TelaInterna';
import { FolhaTime } from '../src/progresso/FolhaTime';
import { ErroApi } from '../src/sessao/api';
import { useSessao } from '../src/sessao/Sessao';
import { cores, raios } from '../src/tema/tokens';

// Tela 41. Nada muda antes de Salvar.
export default function EditarPerfil() {
  const router = useRouter();
  const { eu, mudar } = useSessao();
  const [avatar, setAvatar] = useState<IdAvatar>(avatarDe(eu?.avatar ?? 'perfil'));
  const [nome, setNome] = useState(eu?.nome ?? '');
  const [time, setTime] = useState((eu?.time ?? null) as Time | null);
  const [folha, setFolha] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function salvar() {
    if ([...nome.trim()].length < 2) return setErro('Escreva um nome com pelo menos 2 letras.');
    setOcupado(true);
    setErro(null);
    try {
      await mudar({ avatar, nome, ...(time && { time }) });
      if (router.canGoBack()) router.back();
      else router.replace('/perfil');
    } catch (e) {
      setErro(e instanceof ErroApi && e.status === 0 ? 'Sem internet. Confira a conexão e tente de novo.' : 'Não deu para salvar. Tente de novo.');
    } finally {
      setOcupado(false);
    }
  }

  return (
    <KeyboardAvoidingView style={s.flex} behavior="padding">
      <TelaInterna
        titulo="Editar perfil"
        pe={<><MensagemErro texto={erro} /><BotaoPrincipal texto={ocupado ? 'Salvando…' : 'Salvar'} desativado={ocupado} aoTocar={() => void salvar()} /></>}
      >
        <View style={s.meio}><AvatarGrande id={avatar} /></View>
        <Text style={s.secao} accessibilityRole="header">Avatar</Text>
        <View style={s.avatares} accessibilityRole="radiogroup">
          {(Object.keys(AVATARES) as IdAvatar[]).map((id) => (
            <Pressable
              key={id} accessibilityRole="radio" accessibilityLabel={AVATARES[id].nome} accessibilityState={{ checked: id === avatar }}
              onPress={() => setAvatar(id)} style={[s.opcao, id === avatar && s.escolhido]}
            >
              <Image source={AVATARES[id].imagem} style={s.miniatura} contentFit="cover" contentPosition={{ top: '30%', left: '50%' }} />
            </Pressable>
          ))}
        </View>
        <Text style={s.rotulo} nativeID="rotulo-nome">Nome no jogo</Text>
        <TextInput
          accessibilityLabel="Nome no jogo" accessibilityLabelledBy="rotulo-nome" value={nome} maxLength={14} autoCapitalize="words" returnKeyType="done"
          onChangeText={(t) => { setNome(t); setErro(null); }} style={s.campo}
        />
        <Text style={s.secao} accessibilityRole="header">Time</Text>
        <Pressable accessibilityRole="button" accessibilityHint="Trocar de time" onPress={() => setFolha(true)} style={({ pressed }) => [s.time, pressed && s.tocado]}>
          {time && <Image source={FLAMULAS[time]} style={s.flamula} contentFit="contain" />}
          <Text style={s.timeNome}>{time ?? 'Escolher'}</Text>
          <Text style={s.trocar}>Trocar</Text>
        </Pressable>
        <FolhaTime aberta={folha} atual={time} aoFechar={() => setFolha(false)} aoEscolher={setTime} />
      </TelaInterna>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  flex: { flex: 1, backgroundColor: cores.latte },
  meio: { alignItems: 'center' },
  secao: { fontFamily: 'DynaPuff_700Bold', fontSize: 21, lineHeight: 27, color: cores.espresso },
  avatares: { flexDirection: 'row', gap: 8, maxWidth: 420 },
  opcao: { flex: 1, aspectRatio: 1, borderRadius: 60, padding: 5, backgroundColor: cores.begeForte },
  escolhido: { backgroundColor: cores.coral },
  miniatura: { flex: 1, borderRadius: 60 },
  rotulo: { fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 17, lineHeight: 23, marginTop: 4, marginBottom: -6, color: cores.espresso },
  campo: { minHeight: 54, borderRadius: 16, borderWidth: 2, borderColor: cores.contorno, backgroundColor: cores.creme, paddingHorizontal: 16, fontFamily: 'Nunito_600SemiBold', fontSize: 17, color: cores.espresso },
  time: { borderRadius: raios.raioCartao, backgroundColor: cores.creme, paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 12, boxShadow: '0 2px 9px rgba(120,72,30,0.14)' },
  tocado: { transform: [{ scale: 0.98 }] },
  flamula: { width: 50, height: 50 },
  timeNome: { flex: 1, fontFamily: 'BricolageGrotesque_800ExtraBold', fontSize: 18, lineHeight: 24, color: cores.espresso },
  trocar: { fontFamily: 'Nunito_800ExtraBold', fontSize: 15, lineHeight: 20, color: cores.espresso, textDecorationLine: 'underline' },
});
