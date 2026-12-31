import { WithSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
import type { PropsMapa } from './MapaSkia';

// A versão web existe só para conferir as telas: carrega o Skia antes do mapa. O canvaskit.wasm é copiado à mão.
export function Mapa(props: PropsMapa) {
  return <WithSkiaWeb opts={{ locateFile: (f) => `/${f}` }} getComponent={() => import('./MapaSkia')} componentProps={props} />;
}
