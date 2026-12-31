import * as Location from 'expo-location';
import type { Leitura } from './regras';

const ESPERA = 12_000;
const BOA = 30;

export type Falha = 'desligada' | 'aproximada' | 'sem_sinal';

/** Lê até ter uma posição boa. Se o tempo acabar, fica com a melhor que apareceu. */
export async function lerPosicao(): Promise<Leitura | Falha> {
  const p = await Location.requestForegroundPermissionsAsync();
  if (!p.granted) return 'desligada';
  if (!(await Location.hasServicesEnabledAsync())) {
    await Location.enableNetworkProviderAsync().catch(() => {});
    if (!(await Location.hasServicesEnabledAsync())) return 'desligada';
  }
  // Com a localização aproximada, o erro passa de 1 km.
  if (p.android?.accuracy === 'coarse' || p.ios?.accuracy === 'reduced') return 'aproximada';

  return new Promise((resolver) => {
    let melhor: Leitura | null = null;
    let primeira = true;
    let leitura: Location.LocationSubscription | null = null;
    let acabou = false;
    const terminar = () => {
      if (acabou) return;
      acabou = true;
      clearTimeout(prazo);
      leitura?.remove();
      resolver(melhor ?? 'sem_sinal');
    };
    const prazo = setTimeout(terminar, ESPERA);
    Location.watchPositionAsync(
      { accuracy: Location.Accuracy.Highest, timeInterval: 1000, distanceInterval: 0 },
      ({ coords, timestamp, mocked }) => {
        if (acabou) return;
        // A primeira pode ser uma posição antiga que o sistema tinha guardado.
        const velha = primeira && Date.now() - timestamp > 30_000;
        primeira = false;
        if (velha) return;
        const nova = { latitude: coords.latitude, longitude: coords.longitude, precisao: coords.accuracy ?? Infinity, simulada: mocked === true };
        if (nova.simulada || !melhor || nova.precisao <= melhor.precisao) melhor = nova;
        if (nova.simulada || nova.precisao <= BOA) terminar();
      },
    ).then((l) => {
      leitura = l;
      if (acabou) l.remove();
    }, terminar);
  });
}
