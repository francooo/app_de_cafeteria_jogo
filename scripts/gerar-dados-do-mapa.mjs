// Gera os dados embutidos no app a partir de design/dados. Rodar de novo se eles mudarem:
//   node scripts/gerar-dados-do-mapa.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const raiz = new URL('../', import.meta.url);
const ler = (c) => JSON.parse(readFileSync(new URL(c, raiz), 'utf8'));
const gravar = (c, dados) => writeFileSync(new URL(`apps/mobile/src/dados/${c}`, raiz), JSON.stringify(dados) + '\n');

// Mesma unidade de paraMundo() em apps/mobile/src/mapa/geometria.ts: 0,0001 grau.
const ponto = ([lon, lat]) => [Math.round((lon + 51.25) * 1e5) / 10, Math.round((-30 - lat) * 1e5) / 10];
const { features } = ler('design/dados/contornos.geojson');
const poligonos = (tipo) => features.filter((f) => f.properties.tipo === tipo)
  .map((f) => ({ nome: f.properties.nome, pontos: f.geometry.coordinates[0].map(ponto) }));

gravar('contornos.json', { cidade: poligonos('cidade')[0].pontos, bairros: poligonos('bairro') });
gravar('cafeterias.json', ler('design/dados/cafeterias.json'));
