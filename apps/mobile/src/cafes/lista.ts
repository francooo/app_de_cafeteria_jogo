import { metrosEntre } from '@bah/regras';

export type Cafe = {
  id: string; nome: string; bairro: string; endereco: string | null; latitude: number; longitude: number;
};

export const semAcento = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const ordemAlfabetica = new Intl.Collator('pt-BR', { numeric: true });
export const ordenar = (cafes: Cafe[]) => [...cafes].sort((a, b) => ordemAlfabetica.compare(a.nome, b.nome));

/** Cada palavra da busca precisa aparecer no nome, na rua ou no bairro, sem ligar para acento. */
export function filtrar(cafes: Cafe[], busca: string, bairro: string | null) {
  const palavras = semAcento(busca).split(/\s+/).filter(Boolean);
  return cafes.filter((c) => {
    if (bairro && c.bairro !== bairro) return false;
    if (palavras.length === 0) return true;
    const texto = semAcento(`${c.nome} ${c.endereco ?? ''} ${c.bairro}`);
    return palavras.every((p) => texto.includes(p));
  });
}

/** Bairros do maior para o menor. */
export function contarBairros(cafes: Cafe[]) {
  const total = new Map<string, number>();
  for (const c of cafes) total.set(c.bairro, (total.get(c.bairro) ?? 0) + 1);
  return [...total].map(([nome, quantidade]) => ({ nome, quantidade }))
    .sort((a, b) => b.quantidade - a.quantidade || ordemAlfabetica.compare(a.nome, b.nome));
}

/** Até 3 cafés a no máximo 1 km. */
export const pertinho = (cafe: Cafe, cafes: Cafe[]) =>
  cafes.filter((c) => c.id !== cafe.id).map((c) => ({ cafe: c, metros: metrosEntre(cafe, c) }))
    .filter((p) => p.metros <= 1000).sort((a, b) => a.metros - b.metros).slice(0, 3);

export const textoDistancia = (metros: number) => (metros < 10 ? 'Ao lado' : `${Math.round(metros / 10) * 10} m`);

export const enderecoDe = (c: Cafe) => c.endereco || 'Endereço não informado';

/** A foto é ilustrativa. Sai do id, para cada café ter sempre a mesma. */
export const indiceDaFoto = (id: string, quantas: number) => {
  let h = 0;
  for (const l of id) h = (h * 31 + l.charCodeAt(0)) >>> 0;
  return h % quantas;
};
