/** Em ordem de prioridade: quando dois se encostam, fica o primeiro. Aparece com zoom de `de` até `ate`. */
export type Rotulo = { nome: string; x: number; y: number; de: number; ate: number };

const perto = (nome: string, x: number, y: number, de = 0.5): Rotulo => ({ nome, x, y, de, ate: 99 });
const longe = (nome: string, x: number, y: number, ate = 0.5): Rotulo => ({ nome, x, y, de: 0, ate });

export const ROTULOS: Rotulo[] = [
  longe('Zona Norte', 1000, 60), longe('Zona Leste', 960, 460), longe('Zona Sul', 520, 1250),
  perto('Bom Fim', 353, 322), perto('Cidade Baixa', 266, 404), perto('Centro Histórico', 178, 326),
  perto('Moinhos de Vento', 466, 254), perto('São Geraldo', 472, 98), perto('Auxiliadora', 592, 204),
  perto('Rio Branco', 480, 340), perto('Menino Deus', 262, 530), perto('Floresta', 368, 206),
  perto('Praia de Belas', 160, 470), perto('Santana', 440, 470), perto('Navegantes', 500, 20),
  perto('São João', 622, 70), perto('Independência', 362, 290, 1.3), perto('Redenção', 342, 372, 1.3),
  longe('Guaíba', 30, 470, 1.3),
];
