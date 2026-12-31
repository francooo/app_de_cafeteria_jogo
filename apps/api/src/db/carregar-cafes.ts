import { carregarCafes } from './cafes.js';
import type { Banco } from './conexao.js';
import { comBancoDireto } from './direta.js';

await comBancoDireto(async (db) => {
  console.log(`${await carregarCafes(db as unknown as Banco)} cafés carregados.`);
});
