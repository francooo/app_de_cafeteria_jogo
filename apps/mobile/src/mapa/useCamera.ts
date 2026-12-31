import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import { Easing, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';
import { CENTRAL, LIMITES, limitar, type Alvo } from './geometria';

/** Centro da tela em unidades do mapa e o logaritmo do zoom: animado em linha reta, ele aproxima por igual. */
export type Camera = {
  x: SharedValue<number>; y: SharedValue<number>; lz: SharedValue<number>;
  largura: SharedValue<number>; altura: SharedValue<number>;
  zoomAtual: () => number;
  voar: (alvo: Alvo) => void;
  zoomPor: (fator: number) => void;
};

// Com redução de movimento ligada no aparelho, o Reanimated pula direto para o fim.
const VOO = { duration: 320, easing: Easing.out(Easing.cubic) };

export function useCamera(): Camera {
  const janela = useWindowDimensions();
  const x = useSharedValue(CENTRAL.x), y = useSharedValue(CENTRAL.y), lz = useSharedValue(Math.log(CENTRAL.z));
  const largura = useSharedValue(janela.width), altura = useSharedValue(janela.height);
  return useMemo(() => {
    const voarZoom = (z: number) => lz.set(withTiming(Math.log(limitar(z, LIMITES.zMin, LIMITES.zMax)), VOO));
    return {
      x, y, lz, largura, altura,
      zoomAtual: () => Math.exp(lz.get()),
      voar: (a) => {
        x.set(withTiming(limitar(a.x, LIMITES.xMin, LIMITES.xMax), VOO));
        y.set(withTiming(limitar(a.y, LIMITES.yMin, LIMITES.yMax), VOO));
        voarZoom(a.z);
      },
      zoomPor: (fator) => voarZoom(Math.exp(lz.get()) * fator),
    };
  }, [x, y, lz, largura, altura]);
}
