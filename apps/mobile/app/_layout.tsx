import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque/700Bold';
import { BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque/800ExtraBold';
import { DynaPuff_700Bold } from '@expo-google-fonts/dynapuff/700Bold';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { useFonts } from 'expo-font';
import { Stack, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Modal } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ProvedorExplorar } from '../src/cafes/Explorar';
import { ProvedorVisitas } from '../src/checkin/Visitas';
import { marcarTela, vigiarFalhas } from '../src/falhas/registrar';
import { Bloqueio } from '../src/sessao/Bloqueio';
import { ProvedorSessao, useSessao } from '../src/sessao/Sessao';
import { ProvedorTranca, useTranca } from '../src/sessao/Tranca';
import { cores } from '../src/tema/tokens';

void SplashScreen.preventAutoHideAsync();
vigiarFalhas();

/** O Expo Router mostra esta tela no lugar da que quebrou. */
export { TelaFalha as ErrorBoundary } from '../src/falhas/TelaFalha';

export default function Layout() {
  const [prontas, erro] = useFonts({
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
    DynaPuff_700Bold,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });

  return (
    <GestureHandlerRootView>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <ProvedorSessao>
          {/* Se as letras falharem, o app abre com a letra do sistema em vez de travar. */}
          <ProvedorTranca>
            <ProvedorVisitas>
              <Telas letrasProntas={prontas || erro !== null} />
            </ProvedorVisitas>
          </ProvedorTranca>
        </ProvedorSessao>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function Telas({ letrasProntas }: { letrasProntas: boolean }) {
  const { carregando, eu } = useSessao();
  const { pronta, trancado } = useTranca();
  const pode = letrasProntas && !carregando && pronta;
  // O molde da rota, como cafe/[id]: o registro de falhas não leva qual café era.
  // Durante o desenho, e não num efeito: a tela que quebra ao abrir não chega aos efeitos.
  marcarTela(useSegments().join('/'));
  useEffect(() => {
    if (pode) void SplashScreen.hideAsync();
  }, [pode]);
  if (!pode) return null;
  if (trancado === 'inicio') return <Bloqueio />;

  return (
    <ProvedorExplorar pessoa={eu?.id ?? null}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: cores.latte } }}>
        <Stack.Protected guard={eu === null}>
          <Stack.Screen name="index" />
          <Stack.Screen name="entrar" />
        </Stack.Protected>
        <Stack.Protected guard={eu !== null && !eu.cadastroCompleto}>
          <Stack.Screen name="bairro" />
        </Stack.Protected>
        <Stack.Protected guard={eu !== null && eu.cadastroCompleto}>
          <Stack.Screen name="(abas)" />
          <Stack.Screen name="cafe/[id]" />
          <Stack.Screen name="checkin/[id]" />
          <Stack.Screen name="visita-enviada" />
          <Stack.Screen name="localizacao" />
          <Stack.Screen name="perfil" />
          <Stack.Screen name="editar-perfil" />
          <Stack.Screen name="emblemas" />
          <Stack.Screen name="passaporte" />
          <Stack.Screen name="avisos" />
          <Stack.Screen name="resultado" />
          <Stack.Screen name="configuracoes" />
          <Stack.Screen name="excluir-conta" />
        </Stack.Protected>
      </Stack>
      {/* Por cima de tudo, sem desmontar: um check-in no meio continua de onde estava. */}
      <Modal visible={trancado === 'volta'} animationType="none" statusBarTranslucent navigationBarTranslucent onRequestClose={() => {}}>
        <SafeAreaProvider><Bloqueio /></SafeAreaProvider>
      </Modal>
    </ProvedorExplorar>
  );
}
