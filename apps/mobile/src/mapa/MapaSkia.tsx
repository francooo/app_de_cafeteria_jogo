import {
  Canvas, FilterMode, Group, Image, MipmapMode, PaintStyle, Path, Picture, Skia, StrokeCap, StrokeJoin,
  createPicture, useFont, useImage, type SkCanvas,
} from '@shopify/react-native-skia';
import { memo, useEffect, useMemo, useState } from 'react';
import { PixelRatio, StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { cancelAnimation, useAnimatedReaction, useDerivedValue, useSharedValue, withDecay } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { cores } from '../tema/tokens';
import { FORA_DO_FILTRO, VISITADO, aglomerar, nivelDoZoom, type Marca } from './aglomeracao';
import {
  LIMITES, bairroNoPonto, cafeNoPonto, centroDe, contornoDe, limitar, raioPino, type Ponto,
} from './geometria';
import { QUADROS, type Quadro } from './quadros';
import { ROTULOS } from './rotulos';
import type { Camera } from './useCamera';

export type PropsMapa = {
  camera: Camera;
  /** Na mesma ordem dos cafés. */
  marcas: Marca[];
  selecionado: number;
  bairro: string | null;
  lider: string | null;
  posicao: Ponto | null;
  aoTocar: (alvo: { cafe: number } | { bairro: string } | null) => void;
};

const caminho = (aneis: [number, number][][]) =>
  Skia.Path.MakeFromSVGString(aneis.map((a) => `M${a.map((p) => p.join(',')).join('L')}Z`).join(''))!;

const PIXELS = PixelRatio.get();

/**
 * O desenho da cidade em três níveis de detalhe, um sobre o outro: enquanto o nítido carrega, aparece o de baixo.
 * `vista` traz a faixa de quadros na tela para cada nível, e só eles ficam na memória.
 */
const Cidade = memo(function Cidade({ vista }: { vista: string }) {
  const faixas = JSON.parse(vista) as [nivel: number, i0: number, j0: number, i1: number, j1: number][];
  return faixas.map(([nivel, i0, j0, i1, j1]) => (
    QUADROS.filter((q) => q.nivel === nivel && q.i >= i0 && q.i <= i1 && q.j >= j0 && q.j <= j1)
      .map((q) => <Pedaco key={`${nivel}_${q.i}_${q.j}`} quadro={q} />)
  ));
});

const Pedaco = memo(function Pedaco({ quadro }: { quadro: Quadro }) {
  const imagem = useImage(quadro.img);
  if (!imagem) return null;
  const lado = 1024 / quadro.nivel;
  // Um pixel a mais, por baixo do vizinho, para não aparecer uma linha na emenda.
  const cheio = lado + 1 / quadro.nivel;
  return (
    <Image
      image={imagem} x={quadro.i * lado} y={quadro.j * lado} width={cheio} height={cheio} fit="fill"
      sampling={{ filter: FilterMode.Linear, mipmap: MipmapMode.Linear }}
    />
  );
});

function tinta(cor: string, traco = 0) {
  const p = Skia.Paint();
  p.setAntiAlias(true);
  p.setColor(Skia.Color(cor));
  if (traco) {
    p.setStyle(PaintStyle.Stroke);
    p.setStrokeWidth(traco);
    p.setStrokeJoin(StrokeJoin.Round);
    p.setStrokeCap(StrokeCap.Round);
  }
  return p;
}

/** Desenhos com raio 1 e a ponta em 0,0; as medidas vêm do protótipo. */
function criarDesenhos() {
  return {
    pino: Skia.Path.MakeFromSVGString('M0 0l-.86 -1.5a1 1 0 1 1 1.72 0Z')!,
    xicara: Skia.Path.MakeFromSVGString(
      'M-.58 -2.33h.92v.26a.46 .46 0 0 1 -.92 0ZM.4 -2.21h.12a.22 .22 0 0 1 0 .44h-.16v-.14h.14a.08 .08 0 0 0 0 -.16h-.1Z')!,
    raios: Skia.Path.MakeFromSVGString('M22 -64l5 -10M30 -55l10 -7M34 -44l11 -2')!,
    coroa: Skia.Path.MakeFromSVGString('M-22 -46L-26 -66l13 8 13 -15 13 15 13 -8 -4 20z')!,
    mostarda: tinta(cores.mostarda),
    borda: tinta(cores.cremeClaro, 1),
    claro: tinta(cores.cremeClaro),
    porTipo: [tinta(cores.pinoVisitado), tinta(cores.pinoVisitar), tinta(cores.foraFiltro)],
    ponto: tinta(cores.madeira),
    coral: tinta(cores.coral),
    raiosTinta: tinta(cores.coral, 6),
    etiqueta: tinta('rgba(253,243,232,0.93)'),
    placa: tinta(cores.creme),
    texto: tinta(cores.espresso),
    halo: tinta('rgba(46,111,149,0.3)'),
    eu: tinta(cores.guaiba),
  };
}

function desenharPino(c: SkCanvas, d: ReturnType<typeof criarDesenhos>, x: number, y: number, r: number, borda: number, cor: ReturnType<typeof tinta>) {
  'worklet';
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  d.borda.setStrokeWidth(borda / r);
  c.drawPath(d.pino, d.borda);
  c.drawPath(d.pino, cor);
  if (r > 6.5) c.drawPath(d.xicara, d.claro);
  c.restore();
}

/**
 * O desenho e os contornos seguem a câmera; pinos e nomes são redesenhados por cima a cada quadro, com tamanho
 * constante na tela. Tudo roda fora da thread do React.
 */
export default function MapaSkia({ camera, marcas, selecionado, bairro, lider, posicao, aoTocar }: PropsMapa) {
  /** O filtro ganha destaque; sem filtro, é o bairro líder. */
  const foco = bairro ?? lider;
  const { x, y, lz, largura, altura } = camera;
  const letra = useFont(require('@expo-google-fonts/bricolage-grotesque/700Bold/BricolageGrotesque_700Bold.ttf'), 13);
  const letraPlaca = useFont(require('@expo-google-fonts/bricolage-grotesque/800ExtraBold/BricolageGrotesque_800ExtraBold.ttf'), 20);

  const letraCoroa = useFont(require('@expo-google-fonts/bricolage-grotesque/800ExtraBold/BricolageGrotesque_800ExtraBold.ttf'), 14);

  const d = useMemo(criarDesenhos, []);
  const destaque = useMemo(() => {
    const c = foco ? contornoDe(foco) : undefined;
    return c ? caminho(c) : null;
  }, [foco]);

  const [vista, setVista] = useState('[]');
  useAnimatedReaction(
    () => {
      const z = Math.exp(lz.get()), mw = largura.get() / 2 / z, mh = altura.get() / 2 / z;
      const faixas = [];
      for (const nivel of [1, 2, 4]) {
        // Cada nível entra quando o anterior começaria a ficar borrado.
        if (nivel > 1 && z * PIXELS < nivel * 0.7) break;
        const lado = 1024 / nivel;
        faixas.push([
          nivel, Math.floor((x.get() - mw) / lado), Math.floor((y.get() - mh) / lado),
          Math.floor((x.get() + mw) / lado), Math.floor((y.get() + mh) / lado),
        ]);
      }
      return JSON.stringify(faixas);
    },
    (agora, antes) => { if (agora !== antes) scheduleOnRN(setVista, agora); },
  );

  // Uma cópia só, enviada quando algo muda, em vez de ir junto a cada quadro.
  const cena = useMemo(() => {
    const centro = foco && selecionado < 0 ? centroDe(foco) : null;
    const escondido = centro ? foco : bairro;
    const medir = (nome: string, f: typeof letra) => (f ? f.measureText(nome).width : 0);
    return {
      xs: marcas.map((m) => m.x), ys: marcas.map((m) => m.y), tipos: marcas.map((m) => m.tipo),
      inteiros: aglomerar(marcas), sel: selecionado, eu: posicao,
      rotulos: ROTULOS.filter((r) => r.nome !== escondido).map((r) => ({ ...r, w: medir(r.nome, letra) })),
      placa: centro && foco
        ? { nome: foco, ...centro, w: medir(foco, letraPlaca), coroa: foco === lider ? medir('Bairro líder', letraCoroa) : 0 } : null,
    };
  }, [marcas, selecionado, bairro, foco, lider, posicao, letra, letraPlaca, letraCoroa]);
  const dados = useSharedValue(cena);
  useEffect(() => { dados.set(cena); }, [dados, cena]);

  const transformacao = useDerivedValue(() => {
    const z = Math.exp(lz.get());
    return [{ translateX: largura.get() / 2 - x.get() * z }, { translateY: altura.get() / 2 - y.get() * z }, { scale: z }];
  });
  // Contornos com a mesma espessura na tela em qualquer zoom.
  const tracoLargo = useDerivedValue(() => 9 / Math.exp(lz.get()));
  const tracoFino = useDerivedValue(() => 3.5 / Math.exp(lz.get()));

  const pinos = useDerivedValue(() => {
    const z = Math.exp(lz.get()), w = largura.get(), h = altura.get();
    const ox = w / 2 - x.get() * z, oy = h / 2 - y.get() * z;
    const { xs, ys, tipos, inteiros, sel, eu, rotulos, placa } = dados.get();
    const r = raioPino(z), bit = 1 << nivelDoZoom(z), folga = r * 4;
    return createPicture((c) => {
      const sx = sel >= 0 ? xs[sel]! * z + ox : 0, sy = sel >= 0 ? ys[sel]! * z + oy : 0;
      const pontos: number[] = [];
      const inteirosNaTela: number[] = [];
      for (let i = 0; i < xs.length; i++) {
        if (i === sel) continue;
        const px = xs[i]! * z + ox, py = ys[i]! * z + oy;
        if (px < -folga || px > w + folga || py < -folga || py > h + folga) continue;
        // Quem encosta no selecionado também vira ponto.
        const sob = sel >= 0 && Math.abs(px - sx) < r * 2 && Math.abs(py - sy) < r * 2.3;
        (inteiros[i]! & bit && !sob ? inteirosNaTela : pontos).push(i);
      }
      d.borda.setStrokeWidth(1.6);
      for (const i of pontos) {
        const px = xs[i]! * z + ox, py = ys[i]! * z + oy;
        c.drawCircle(px, py, r * 0.3, d.borda);
        c.drawCircle(px, py, r * 0.3, d.ponto);
      }
      for (let tipo = FORA_DO_FILTRO; tipo >= VISITADO; tipo--) {
        for (const i of inteirosNaTela) {
          if (tipos[i] === tipo) desenharPino(c, d, xs[i]! * z + ox, ys[i]! * z + oy, r, 2.6, d.porTipo[tipo]!);
        }
      }
      if (letra) {
        const postos: { x: number; y: number; m: number }[] = [];
        for (const t of rotulos) {
          if (z < t.de || z >= t.ate) continue;
          const px = t.x * z + ox, py = t.y * z + oy, m = t.w / 2 + 10;
          if (px < -m || px > w + m || py < -12 || py > h + 12) continue;
          if (postos.some((o) => Math.abs(o.x - px) < o.m + m && Math.abs(o.y - py) < 26)) continue;
          postos.push({ x: px, y: py, m });
          c.drawRRect(Skia.RRectXY(Skia.XYWHRect(px - m, py - 12, m * 2, 24), 12, 12), d.etiqueta);
          c.drawText(t.nome, px - t.w / 2, py + 4.5, d.texto, letra);
        }
      }
      if (eu) {
        const px = eu.x * z + ox, py = eu.y * z + oy;
        c.drawCircle(px, py, 36, d.halo);
        c.drawCircle(px, py, 14, d.claro);
        c.drawCircle(px, py, 10, d.eu);
      }
      if (placa && letraPlaca) {
        const px = placa.x * z + ox, py = placa.y * z + oy - 8, m = placa.w / 2 + 14;
        if (placa.coroa && letraCoroa) {
          const faixa = Skia.RRectXY(Skia.XYWHRect(px - 54, py - 48, 108, 24), 12, 12);
          d.borda.setStrokeWidth(3);
          c.save();
          c.translate(px, py);
          c.drawPath(d.coroa, d.borda);
          c.drawPath(d.coroa, d.mostarda);
          c.restore();
          c.drawRRect(faixa, d.borda);
          c.drawRRect(faixa, d.mostarda);
          c.drawText('Bairro líder', px - placa.coroa / 2, py - 31, d.texto, letraCoroa);
        }
        c.drawRRect(Skia.RRectXY(Skia.XYWHRect(px - m, py - 26, m * 2, 33), 16, 16), d.placa);
        c.drawText(placa.nome, px - placa.w / 2, py - 3, d.texto, letraPlaca);
      }
      if (sel >= 0) {
        desenharPino(c, d, sx, sy, 21, 9, d.coral);
        c.save();
        c.translate(sx, sy);
        c.drawPath(d.raios, d.raiosTinta);
        c.restore();
      }
    }, Skia.XYWHRect(0, 0, w, h));
  });

  const gestos = useMemo(() => {
    const tocar = (tx: number, ty: number, z: number) => {
      const i = cafeNoPonto(marcas, tx, ty, z);
      const b = i < 0 ? bairroNoPonto(tx, ty) : null;
      aoTocar(i >= 0 ? { cafe: i } : b ? { bairro: b } : null);
    };
    const parar = () => {
      'worklet';
      cancelAnimation(x);
      cancelAnimation(y);
      cancelAnimation(lz);
    };
    const arrastar = Gesture.Pan().averageTouches(true)
      .onBegin(parar)
      .onChange((e) => {
        const z = Math.exp(lz.get());
        x.set(limitar(x.get() - e.changeX / z, LIMITES.xMin, LIMITES.xMax));
        y.set(limitar(y.get() - e.changeY / z, LIMITES.yMin, LIMITES.yMax));
      })
      .onEnd((e) => {
        const z = Math.exp(lz.get());
        x.set(withDecay({ velocity: -e.velocityX / z, clamp: [LIMITES.xMin, LIMITES.xMax] }));
        y.set(withDecay({ velocity: -e.velocityY / z, clamp: [LIMITES.yMin, LIMITES.yMax] }));
      });
    const pincar = Gesture.Pinch().onChange((e) => {
      const z = Math.exp(lz.get());
      const novo = limitar(z * e.scaleChange, LIMITES.zMin, LIMITES.zMax);
      // O lugar entre os dedos fica parado.
      const fx = e.focalX - largura.get() / 2, fy = e.focalY - altura.get() / 2;
      x.set(limitar(x.get() + fx / z - fx / novo, LIMITES.xMin, LIMITES.xMax));
      y.set(limitar(y.get() + fy / z - fy / novo, LIMITES.yMin, LIMITES.yMax));
      lz.set(Math.log(novo));
    });
    const toque = Gesture.Tap().onEnd((e) => {
      const z = Math.exp(lz.get());
      scheduleOnRN(tocar, x.get() + (e.x - largura.get() / 2) / z, y.get() + (e.y - altura.get() / 2) / z, z);
    });
    return Gesture.Simultaneous(arrastar, pincar, toque);
  }, [marcas, aoTocar, x, y, lz, largura, altura]);

  return (
    <GestureDetector gesture={gestos}>
      <View
        style={StyleSheet.absoluteFill}
        accessible
        accessibilityRole="image"
        accessibilityLabel="Mapa de Porto Alegre com as cafeterias. A aba Cafés tem a mesma lista em texto."
        onLayout={({ nativeEvent: { layout } }) => { largura.set(layout.width); altura.set(layout.height); }}
      >
        {/* As artes são sRGB; o padrão do Skia (P3) deixaria tudo mais saturado. */}
        <Canvas style={s.tela} colorSpace="srgb">
          <Group transform={transformacao}>
            <Cidade vista={vista} />
            {destaque && (
              <>
                <Path path={destaque} color="rgba(242,183,5,0.3)" />
                <Path path={destaque} color="rgba(255,226,122,0.5)" style="stroke" strokeWidth={tracoLargo} strokeJoin="round" />
                <Path path={destaque} color="#F7C51E" style="stroke" strokeWidth={tracoFino} strokeJoin="round" />
              </>
            )}
          </Group>
          <Picture picture={pinos} />
        </Canvas>
      </View>
    </GestureDetector>
  );
}

const s = StyleSheet.create({ tela: { flex: 1, backgroundColor: '#dccbab' } });
