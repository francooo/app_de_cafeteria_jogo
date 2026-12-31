// Lê o que baixar.sh trouxe e gera: os contornos dos bairros e os cafés embutidos no app, e a entrada de desenhar.py.
// Troca "Zona Norte/Leste/Sul" pelo bairro oficial de cada café em design/dados/cafeterias.json, que alimenta o banco.
//   node scripts/mapa/preparar.mjs <pasta do baixar.sh>
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const pasta = process.argv[2];
const raiz = new URL('../../', import.meta.url);
const osm = (n) => JSON.parse(readFileSync(join(pasta, `${n}.json`), 'utf8')).elements;
// Mesma unidade de paraMundo() em apps/mobile/src/mapa/geometria.ts: 0,0001 grau.
const mundo = (lon, lat) => [(lon + 51.25) * 1e4, (-30 - lat) * 1e4];
const perto = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6;
const linha = (g) => g.map((p) => mundo(p.lon, p.lat));
const arredondar = (p, casas = 10) => p.map((v) => Math.round(v * casas) / casas);

/** Junta os pedaços de uma relação em anéis fechados, de fora e de dentro. */
function aneis(e) {
  if (e.type === 'way') return [linha(e.geometry)];
  const trechos = e.members.filter((m) => m.type === 'way' && m.geometry).map((m) => linha(m.geometry));
  const prontos = [];
  while (trechos.length) {
    let r = trechos.shift();
    while (!(r.length > 3 && perto(r[0], r.at(-1)))) {
      const fim = r.at(-1), i = trechos.findIndex((t) => perto(t[0], fim) || perto(t.at(-1), fim));
      if (i < 0) break;
      const [t] = trechos.splice(i, 1);
      r = r.concat((perto(t[0], fim) ? t : t.reverse()).slice(1));
    }
    prontos.push(r);
  }
  return prontos;
}

/** Douglas-Peucker. */
function simplificar(p, tol) {
  if (p.length < 3) return p;
  const [a, b] = [p[0], p.at(-1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let pior = 0, onde = 0;
  for (let i = 1; i < p.length - 1; i++) {
    const v = d < 1e-9 ? Math.hypot(p[i][0] - a[0], p[i][1] - a[1])
      : Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / d;
    if (v > pior) { pior = v; onde = i; }
  }
  return pior <= tol ? [a, b] : [...simplificar(p.slice(0, onde + 1), tol).slice(0, -1), ...simplificar(p.slice(onde), tol)];
}
const area = (p) => Math.abs(p.reduce((s, [x, y], i) => { const q = p[(i + 1) % p.length]; return s + x * q[1] - q[0] * y; }, 0) / 2);
function dentro(p, x, y) {
  let r = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    if ((p[i][1] > y) !== (p[j][1] > y) && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) r = !r;
  }
  return r;
}
const distancia = (p, x, y) => Math.min(...p.map(([a, b], i) => {
  const [c, d] = p[(i + 1) % p.length], l = (c - a) ** 2 + (d - b) ** 2 || 1;
  const t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / l));
  return Math.hypot(x - a - t * (c - a), y - b - t * (d - b));
}));

const agua = osm('agua');
const aeroporto = agua.find((e) => e.tags.name === 'Aeroporto Internacional de Porto Alegre');
const bairros = [
  // O pacote escreve "Mont'Serrat".
  ...osm('bairros').map((e) => ({ nome: e.tags.name === 'Montserrat' ? "Mont'Serrat" : e.tags.name, aneis: aneis(e) })),
  // O mapa oficial deixa o aeroporto sem bairro.
  { nome: 'Aeroporto', aneis: aneis(aeroporto) },
].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));

const arquivoCafes = new URL('design/dados/cafeterias.json', raiz);
const cafes = JSON.parse(readFileSync(arquivoCafes, 'utf8'));
let trocados = 0;
for (const c of cafes) {
  if (!c.bairro.startsWith('Zona ')) continue;
  const [x, y] = mundo(c.longitude, c.latitude);
  const certo = bairros.find((b) => b.aneis.some((r) => dentro(r, x, y)))
    ?? bairros.map((b) => ({ b, d: Math.min(...b.aneis.map((r) => distancia(r, x, y))) })).sort((a, b) => a.d - b.d)[0].b;
  c.bairro = certo.nome;
  trocados++;
}
if (trocados) writeFileSync(arquivoCafes, JSON.stringify(cafes, null, 1));
console.log(`${trocados} cafés saíram de "Zona"; ${new Set(cafes.map((c) => c.bairro)).size} bairros com café.`);

const app = (c, dados) => writeFileSync(new URL(`apps/mobile/src/dados/${c}`, raiz), JSON.stringify(dados) + '\n');
app('cafeterias.json', cafes);
app('contornos.json', bairros.map((b) => ({
  nome: b.nome,
  // Ilhotas menores que um quarteirão não ajudam no toque nem no contorno.
  aneis: b.aneis.filter((r, _, todos) => area(r) > 40 || r === todos[0]).map((r) => simplificar(r, 0.7).map((p) => arredondar(p))),
})));

const LARGURA = { motorway: 5.6, trunk: 5.2, primary: 4.8, secondary: 4.2, tertiary: 3.3, residential: 2.3, unclassified: 2.3, living_street: 1.7, pedestrian: 1.7 };
const doTipo = (t) => (t.natural === 'wetland' || t.natural === 'grassland' || t.landuse === 'grass' || t.landuse === 'meadow' ? 'campo'
  : ['wood', 'scrub', 'heath'].includes(t.natural) || t.landuse === 'forest' ? 'mata' : 'parque');
const poligonos = (l) => l.map((e) => aneis(e).filter((r) => r.length > 3).map((r) => r.map((p) => arredondar(p))));
const fechado = (e) => e.type === 'relation' || perto(linha(e.geometry)[0], linha(e.geometry).at(-1));
writeFileSync(join(pasta, 'desenho.json'), JSON.stringify({
  terra: poligonos([...osm('bairros'), aeroporto]),
  ilhas: poligonos(osm('bairros').filter((e) => e.tags.name === 'Arquipélago'))[0],
  agua: poligonos(agua.filter((e) => e.tags.natural === 'water' && fechado(e))),
  // Riachos ficam de fora: na cidade, boa parte corre canalizada.
  rios: agua.filter((e) => ['river', 'canal'].includes(e.tags.waterway) && !e.tags.tunnel).map((e) => ({ l: 3, p: linha(e.geometry).map((p) => arredondar(p)) })),
  pistas: agua.filter((e) => e.tags.aeroway === 'runway').map((e) => linha(e.geometry).map((p) => arredondar(p))),
  aeroporto: poligonos([aeroporto])[0],
  verde: osm('verde').filter(fechado).map((e) => ({ tipo: doTipo(e.tags), aneis: poligonos([e])[0] })).filter((v) => v.aneis.length),
  ruas: osm('ruas').filter((e) => e.tags.tunnel !== 'yes').map((e) => {
    const base = e.tags.highway.replace('_link', '');
    return { l: LARGURA[base] * (base === e.tags.highway ? 1 : 0.6), p: linha(e.geometry).map((p) => arredondar(p)) };
  }).sort((a, b) => a.l - b.l),
}));
