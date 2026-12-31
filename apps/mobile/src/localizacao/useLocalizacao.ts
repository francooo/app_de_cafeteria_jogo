import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { AppState, Linking } from 'react-native';
import { paraMundo, type Ponto } from '../mapa/geometria';

const JA_PEDIU = 'bah.localizacao.pedida';
export const marcarPedido = () => AsyncStorage.setItem(JA_PEDIU, '1').catch(() => {});

/** Abre a caixa do sistema ou, se ela já foi recusada de vez, os ajustes do aparelho. */
export async function permitirLocalizacao() {
  const p = await Location.requestForegroundPermissionsAsync();
  if (!p.granted) {
    if (!p.canAskAgain) await Linking.openSettings().catch(() => {});
    return false;
  }
  if (!(await Location.hasServicesEnabledAsync())) await Location.enableNetworkProviderAsync().catch(() => {});
  return true;
}

/** Acompanha a posição só enquanto a tela está aberta. Nada sai do aparelho. */
export function useLocalizacao(aoPrecisarPedir: () => void) {
  const [desligada, setDesligada] = useState(false);
  const [posicao, setPosicao] = useState<Ponto | null>(null);
  const [vez, setVez] = useState(0);

  useFocusEffect(useCallback(() => {
    let valendo = true;
    let leitura: Location.LocationSubscription | null = null;
    const parar = () => { leitura?.remove(); leitura = null; };

    async function conferir() {
      const p = await Location.getForegroundPermissionsAsync();
      if (!valendo) return;
      if (p.status === 'undetermined' && !(await AsyncStorage.getItem(JA_PEDIU).catch(() => '1'))) {
        if (valendo) aoPrecisarPedir();
        return;
      }
      const ligada = p.granted && (await Location.hasServicesEnabledAsync());
      if (!valendo) return;
      setDesligada(!ligada);
      parar();
      if (!ligada) return setPosicao(null);
      const nova = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, distanceInterval: 10 },
        ({ coords }) => { if (valendo) setPosicao(paraMundo(coords.longitude, coords.latitude)); },
      );
      parar();
      leitura = nova;
      if (!valendo) parar();
    }
    const tentar = () => void conferir().catch(() => { if (valendo) setDesligada(true); });
    tentar();
    // Quem volta dos ajustes do aparelho encontra o mapa já atualizado.
    const app = AppState.addEventListener('change', (estado) => (estado === 'active' ? tentar() : parar()));
    return () => { valendo = false; parar(); app.remove(); };
  }, [aoPrecisarPedir, vez]));

  const ligar = useCallback(async () => {
    await permitirLocalizacao().catch(() => false);
    setVez((v) => v + 1);
  }, []);
  return { desligada, posicao, ligar };
}
