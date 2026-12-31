import { makeImageFromView } from '@shopify/react-native-skia';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import type { Component, RefObject } from 'react';

/** Fotografa o cartão e abre o compartilhamento do sistema. Falha se o aparelho não conseguir. */
export async function compartilharImagem(cartao: RefObject<unknown>) {
  const foto = await makeImageFromView(cartao as RefObject<Component>);
  if (!foto || !(await Sharing.isAvailableAsync())) throw new Error('sem imagem');
  const arquivo = new File(Paths.cache, 'bah-cafe.png');
  arquivo.create({ overwrite: true });
  arquivo.write(foto.encodeToBytes());
  await Sharing.shareAsync(arquivo.uri, { mimeType: 'image/png', dialogTitle: 'Compartilhar' });
}
