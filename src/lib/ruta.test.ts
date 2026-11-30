import { expect, test } from 'vitest';
import { caminos, leccionesDeCamino, leerEtapas, leerPlan } from './ruta';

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

const ruta = `# Ruta

## Etapas

| Etapa | Cuándo | Meta |
|---|---|---|
| 1 | Bloque actual | Bases |
| 2 | Bloque 2 | Más |

## 4. Ciberseguridad

| # | Lección | Etapa | Objetivo | Adelanta | Recurso |
|---|---|---|---|---|---|
| 01 | Mentalidad y ética | 1 | Tríada CIA | FO18 | — |
| 04 | OWASP Top 10 | 2 | Las 10 categorías | FP28 | [OWASP](https://owasp.org/) |

**Proyecto:** algo.

## Proyectos puente

| Proyecto | Une | Etapa | Idea |
|---|---|---|---|
| App | Fullstack | 3 | Algo |
`;

test('lee las etapas y el plan de un camino desde docs/RUTA.md', () => {
  expect(leerEtapas(ruta)).toEqual([
    { numero: 1, cuando: 'Bloque actual', meta: 'Bases' },
    { numero: 2, cuando: 'Bloque 2', meta: 'Más' },
  ]);
  expect(leerPlan(ruta, 'seguridad')).toEqual([
    { orden: 1, titulo: 'Mentalidad y ética', etapa: 1, objetivo: 'Tríada CIA' },
    { orden: 4, titulo: 'OWASP Top 10', etapa: 2, objetivo: 'Las 10 categorías' },
  ]);
  expect(leerPlan(ruta, 'ml')).toEqual([]);
});
