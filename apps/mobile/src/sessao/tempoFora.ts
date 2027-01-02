export const MINUTOS_FORA = 5;
/** Relógio que voltou no tempo também tranca. */
export const ficouFora = (saiuEm: number | null, agora: number) =>
  saiuEm !== null && (agora < saiuEm || agora - saiuEm >= MINUTOS_FORA * 60_000);
