import { expect, test } from 'vitest';
import { crearTarjeta, programarTarjeta } from './repaso';

test('una tarjeta comienza disponible y FSRS ordena las cuatro respuestas por la próxima fecha', () => {
  const ahora = new Date('2026-11-28T12:00:00Z');
  const tarjeta = crearTarjeta('materias/fp27/01', 'Frente', 'Reverso', ahora);
  expect(tarjeta.estado.dueAt).toEqual(ahora);

  const fechas = (['Otra vez', 'Difícil', 'Bien', 'Fácil'] as const)
    .map((calificacion) => programarTarjeta(tarjeta, calificacion, ahora).estado.dueAt.getTime());
  expect(fechas.every((fecha) => fecha > ahora.getTime())).toBe(true);
  expect(fechas).toEqual([...fechas].sort((a, b) => a - b));
  expect(tarjeta.estado.reps).toBe(0);
});
