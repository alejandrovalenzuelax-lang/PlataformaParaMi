import { expect, test } from 'vitest';
import { caminos, leccionesDeCamino } from './ruta';

test('ordena las lecciones de un camino y deja fuera las de otros', () => {
  const lecciones = [
    { id: 'seguridad/04-owasp', data: { ruta: 'seguridad', orden: 4 } },
    { id: 'ml/01-pandas', data: { ruta: 'ml', orden: 1 } },
    { id: 'seguridad/02-b', data: { ruta: 'seguridad', orden: 2 } },
    { id: 'seguridad/02-a', data: { ruta: 'seguridad', orden: 2 } },
  ];
  expect(leccionesDeCamino(lecciones, 'seguridad').map(({ id }) => id))
    .toEqual(['seguridad/02-a', 'seguridad/02-b', 'seguridad/04-owasp']);
  expect(leccionesDeCamino(lecciones, 'fullstack')).toEqual([]);
});

test('los caminos coinciden con los de docs/RUTA.md', () => {
  expect(caminos.map(({ clave }) => clave)).toEqual(['fundamentos', 'fullstack', 'ml', 'seguridad']);
});
