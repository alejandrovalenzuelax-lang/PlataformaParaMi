import { expect, test } from 'vitest';
import { actualizarAvance } from './progreso';

test('marca como vista con 0 % y conserva el mayor porcentaje de los registros anteriores', () => {
  const ahora = new Date('2026-11-28T12:00:00Z');
  expect(actualizarAvance(undefined, 'ejemplo', 0, ahora)).toEqual({
    leccion: 'ejemplo', porcentaje: 0, vista: true, ultima_visita: ahora.toISOString(),
  });
  expect(actualizarAvance({ leccion: 'ejemplo', porcentaje: 65 }, 'ejemplo', 23, ahora).porcentaje).toBe(65);
  expect(actualizarAvance(undefined, 'ejemplo', 110, ahora).porcentaje).toBe(100);
});
