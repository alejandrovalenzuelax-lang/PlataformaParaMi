import { expect, test } from 'vitest';
import { prepararTarjeta, programarTarjeta } from './repaso';

test('una tarjeta comienza disponible y FSRS ordena las cuatro respuestas por la próxima fecha', () => {
  const ahora = new Date('2026-11-28T12:00:00Z');
  const tarjeta = prepararTarjeta('materias/fp27/01', { frente: 'Frente', reverso: 'Reverso' }, ahora);
  expect(tarjeta.estado.dueAt).toEqual(ahora);

  const fechas = (['Otra vez', 'Difícil', 'Bien', 'Fácil'] as const)
    .map((calificacion) => programarTarjeta(tarjeta, calificacion, ahora).estado.dueAt.getTime());
  expect(fechas.every((fecha) => fecha > ahora.getTime())).toBe(true);
  expect(fechas).toEqual([...fechas].sort((a, b) => a - b));
  expect(tarjeta.estado.reps).toBe(0);
});

test('migra la clave anterior y conserva el repaso cuando se corrige el texto', () => {
  const ahora = new Date('2026-11-28T12:00:00Z');
  const leccion = 'materias/fp27/01';
  const contenido = { frente: 'Frente', reverso: 'Reverso' };
  const anterior = programarTarjeta(prepararTarjeta(leccion, contenido, ahora), 'Fácil', ahora);
  const migrada = prepararTarjeta(leccion, { ...contenido, id: 'and-1' }, ahora, anterior);
  const corregida = prepararTarjeta(leccion, { ...contenido, id: 'and-1', reverso: 'Corrección' }, ahora, migrada);

  expect(migrada.id).not.toBe(anterior.id);
  expect(corregida.id).toBe(migrada.id);
  expect(corregida.estado).toBe(anterior.estado);
  expect(corregida.ultimoRepaso).toBe(anterior.ultimoRepaso);
  expect(corregida.reverso).toBe('Corrección');
});
