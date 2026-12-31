import { indiceDaFoto } from './lista';

const FOTOS: number[] = [
  require('../../assets/cafes/padoca.webp'), require('../../assets/cafes/livros.webp'),
  require('../../assets/cafes/fachada.webp'), require('../../assets/cafes/sobrado.webp'),
  require('../../assets/cafes/pao-de-queijo.webp'), require('../../assets/cafes/quadro.webp'),
  require('../../assets/cafes/latte.webp'), require('../../assets/cafes/casas.webp'),
];

export const fotoDe = (id: string) => FOTOS[indiceDaFoto(id, FOTOS.length)]!;
