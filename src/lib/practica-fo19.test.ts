import { expect, it } from 'vitest';
import { validarPracticaFo19 } from './practica-fo19';

it('comprueba cada fase del flujo ETL de forma independiente', () => {
  expect(validarPracticaFo19('etl', ['zip', 'json', 'filtro'])).toEqual([true, false, false]);
  expect(validarPracticaFo19('etl', ['zip', 'filtro', 'json'])).toEqual([true, true, true]);
});

it('distingue los hechos censales del contexto y admite que falten respuestas', () => {
  expect(validarPracticaFo19('estrella', ['lugar', 'conteos'])).toEqual([true, true, false]);
  expect(validarPracticaFo19('estrella', ['lugar', 'conteos', 'corte'])).toEqual([true, true, true]);
});
