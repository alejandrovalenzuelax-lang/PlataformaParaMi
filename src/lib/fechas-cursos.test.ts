import { expect, test } from 'vitest';
import { diasHasta } from './fechas-cursos';

test('calcula el cierre por fecha local de Ciudad de México, incluso cerca de medianoche UTC', () => {
  const noche = new Date('2026-12-01T04:00:00Z');
  expect(diasHasta('2026-12-14', noche)).toBe(14);
  expect(diasHasta('2026-11-30', noche)).toBe(0);
  expect(diasHasta('2026-11-29', noche)).toBe(-1);
});
