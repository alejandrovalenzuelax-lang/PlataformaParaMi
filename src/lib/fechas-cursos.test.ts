import { expect, test } from 'vitest';
import { diasHasta } from './fechas-cursos';

test('calcula el cierre por fecha local de Ciudad de México, incluso cerca de medianoche UTC', () => {
  const noche = new Date('2026-12-01T04:00:00Z');
  expect(diasHasta('2026-12-14', noche)).toBe(14);
  expect(diasHasta('2026-11-30', noche)).toBe(0);
  expect(diasHasta('2026-11-29', noche)).toBe(-1);
});

test('maneja cambios de año y años bisiestos sin desfase', () => {
  const finDeAnio = new Date('2027-12-31T18:00:00Z');
  expect(diasHasta('2028-01-01', finDeAnio)).toBe(1);
  expect(diasHasta('2028-02-29', new Date('2028-02-28T18:00:00Z'))).toBe(1);
  expect(diasHasta('2028-03-01', new Date('2028-02-28T18:00:00Z'))).toBe(2);
});
