import { BAIRROS, centroDe } from './geometria';

/** Em ordem de prioridade: quando dois se encostam, fica o primeiro. Aparece a partir do zoom `de` até `ate`. */
export type Rotulo = { nome: string; x: number; y: number; de: number; ate: number };

const nome = (n: string, x: number, y: number, de = 0.5): Rotulo => ({ nome: n, x, y, de, ate: 99 });

// Lugares escolhidos à mão na ilustração.
const DO_CENTRO: Rotulo[] = [
  nome('Bom Fim', 353, 322), nome('Cidade Baixa', 266, 404), nome('Centro Histórico', 178, 326),
  nome('Moinhos de Vento', 466, 254), nome('São Geraldo', 472, 98), nome('Auxiliadora', 592, 204),
  nome('Rio Branco', 480, 340), nome('Menino Deus', 262, 530), nome('Floresta', 368, 206),
  nome('Praia de Belas', 160, 470), nome('Santana', 440, 470), nome('Navegantes', 500, 20),
  nome('São João', 622, 70), nome('Independência', 362, 290, 1.3), nome('Redenção', 342, 372, 1.3),
];
const jaTem = new Set(DO_CENTRO.map((r) => r.nome));

export const ROTULOS: Rotulo[] = [
  ...DO_CENTRO,
  ...BAIRROS.filter((b) => !jaTem.has(b.nome)).map((b) => {
    const c = centroDe(b.nome)!;
    return nome(b.nome, c.x, c.y);
  }),
  { nome: 'Guaíba', x: 30, y: 470, de: 0, ate: 1.3 },
];
