import { expect, test } from 'vitest';
import { ficouFora } from '../src/sessao/tempoFora';

test('tranca depois de 5 minutos fora, ou se o relógio voltar', () => {
  const saiu = 1_000_000_000;
  expect(ficouFora(null, saiu)).toBe(false);
  expect(ficouFora(saiu, saiu + 299_999)).toBe(false);
  expect(ficouFora(saiu, saiu + 300_000)).toBe(true);
  expect(ficouFora(saiu, saiu - 1)).toBe(true);
});
