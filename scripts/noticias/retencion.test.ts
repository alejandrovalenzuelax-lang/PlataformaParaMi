import { expect, test } from 'vitest';
import { loteVencido } from './retencion';

test('retira solo lotes válidos de más de 30 días según la fecha de Ciudad de México', () => {
  const ahora = new Date('2026-11-29T02:00:00Z');
  expect(loteVencido('2026-10-28.json', ahora)).toBe(true);
  expect(loteVencido('2026-10-29.json', ahora)).toBe(false);
  expect(loteVencido('2026-10-31.json', ahora)).toBe(false);
  expect(loteVencido('2026-02-30.json', ahora)).toBe(false);
  expect(loteVencido('.gitkeep', ahora)).toBe(false);
});
