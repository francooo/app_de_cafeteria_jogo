export const xpMinimo = (nivel: number) => 60 * (nivel - 1) ** 2;

export const nivelDe = (xp: number) => 1 + Math.floor(Math.sqrt(xp / 60));

/** A barra mostra o XP total sobre o XP do próximo nível (720/960), não o avanço dentro do nível. */
export function progressoNivel(xp: number) {
  const nivel = nivelDe(xp);
  const proximo = xpMinimo(nivel + 1);
  return { nivel, xp, proximo, faltam: proximo - xp, fracao: xp / proximo };
}
