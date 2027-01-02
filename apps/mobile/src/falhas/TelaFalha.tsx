import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BotaoPrincipal } from '../componentes/BotaoPrincipal';
import { cores } from '../tema/tokens';
import { registrarFalha } from './registrar';

/** No lugar de uma tela que quebrou. Não usa provedores nem a barra: eles podem ser a causa. */
export function TelaFalha({ error, retry }: { error: Error; retry: () => Promise<void> }) {
  useEffect(() => { registrarFalha(error); }, [error]);
  // Se quebrou ao abrir, a tela de abertura ainda está por cima.
  useEffect(() => { void SplashScreen.hideAsync().catch(() => {}); }, []);
  return (
    <View style={s.tela}>
      <Image source={require('../../assets/objetos/xicara.webp')} style={s.xicara} contentFit="contain" />
      <Text style={s.titulo} accessibilityRole="header">Algo deu errado</Text>
      <Text style={s.texto}>O problema foi registrado, sem os seus dados. Seu progresso está guardado.</Text>
      <View style={s.botao}><BotaoPrincipal texto="Tentar de novo" aoTocar={() => void retry()} /></View>
    </View>
  );
}

const s = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.latte, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  xicara: { width: 150, height: 150 },
  titulo: { fontFamily: 'DynaPuff_700Bold', fontSize: 31, lineHeight: 38, color: cores.espresso, textAlign: 'center' },
  texto: { fontFamily: 'Nunito_600SemiBold', fontSize: 17, lineHeight: 25, color: cores.espresso, textAlign: 'center', maxWidth: 340 },
  botao: { width: '100%', maxWidth: 400, marginTop: 8 },
});
