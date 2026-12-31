import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque/700Bold';
import { BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque/800ExtraBold';
import { DynaPuff_700Bold } from '@expo-google-fonts/dynapuff/700Bold';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ProvedorExplorar } from '../src/cafes/Explorar';
import { ProvedorVisitas } from '../src/checkin/Visitas';
import { ProvedorSessao, useSessao } from '../src/sessao/Sessao';
import { cores } from '../src/tema/tokens';

void SplashScreen.preventAutoHideAsync();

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
          <ProvedorVisitas>
            <Telas letrasProntas={prontas || erro !== null} />
          </ProvedorVisitas>
        </ProvedorSessao>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function Telas({ letrasProntas }: { letrasProntas: boolean }) {
  const { carregando, eu } = useSessao();
  const pode = letrasProntas && !carregando;
  useEffect(() => {
    if (pode) void SplashScreen.hideAsync();
  }, [pode]);
  if (!pode) return null;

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
    </ProvedorExplorar>
  );
}
