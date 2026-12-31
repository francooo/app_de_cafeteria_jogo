export const PONTOS_BAIRRO = 25;
export const BAIRROS_BATALHA = [
  'Bom Fim', 'Cidade Baixa', 'Centro Histórico', 'Moinhos de Vento',
  'Auxiliadora', 'Rio Branco', 'Menino Deus', 'São Geraldo',
] as const;

/** `atingidoEm`: quando o bairro chegou ao total atual. No empate, lidera quem chegou antes. */
export type PontosBairro = { bairro: string; pontos: number; atingidoEm: number };

export function placar(pontos: readonly PontosBairro[]): PontosBairro[] {
  return BAIRROS_BATALHA
    .map((bairro) => pontos.find((p) => p.bairro === bairro) ?? { bairro, pontos: 0, atingidoEm: Infinity })
    .sort((a, b) => b.pontos - a.pontos || (a.atingidoEm === b.atingidoEm ? 0 : a.atingidoEm - b.atingidoEm));
}

/** Sem pontos na semana não há líder, e portanto não há bônus. */
export function lider(pontos: readonly PontosBairro[]): string | null {
  const primeiro = placar(pontos)[0];
  return primeiro && primeiro.pontos > 0 ? primeiro.bairro : null;
}
