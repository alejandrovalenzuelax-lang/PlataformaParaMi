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

test('recuerda cuándo se terminó aunque la lección se vuelva a abrir', () => {
  const primero = new Date('2026-12-28T18:00:00Z');
  const despues = new Date('2027-01-05T18:00:00Z');
  const terminada = actualizarAvance(undefined, 'ejemplo', 100, primero);
  expect(terminada.terminada).toBe(primero.toISOString());
  expect(actualizarAvance(terminada, 'ejemplo', 0, despues)).toMatchObject({
    porcentaje: 100, terminada: primero.toISOString(), ultima_visita: despues.toISOString(),
  });
  // Registro guardado antes de que existiera `terminada`.
  const anterior = { leccion: 'ejemplo', porcentaje: 100, ultima_visita: primero.toISOString() };
  expect(actualizarAvance(anterior, 'ejemplo', 0, despues).terminada).toBe(primero.toISOString());
});
