import { expect, test } from 'vitest';
import { leccionMateria, leccionRuta } from './esquemas';

test('valida el frontmatter de una materia y distingue su ruta de estudio', () => {
  const datos = {
    titulo: 'Compuertas lógicas',
    orden: 1,
    duracion_min: 15,
    nivel: 'basico',
    estado: 'borrador',
    objetivos: ['Leer las entradas', 'Calcular la salida'],
    fuentes: [{ titulo: 'Project 1', autor: 'Nisan y Schocken', url: 'https://www.nand2tetris.org/project01' }],
  };

  expect(leccionMateria.safeParse({ ...datos, materia: 'FP27' }).success).toBe(true);
  expect(leccionMateria.safeParse({ ...datos, materia: 'FA06' }).success).toBe(true);
  expect(leccionMateria.safeParse({ ...datos, materia: 'FP32' }).success).toBe(true);
  expect(leccionMateria.safeParse({ ...datos, materia: 'FA07' }).success).toBe(true);
  expect(leccionMateria.safeParse({ ...datos, materia: 'FP35' }).success).toBe(true);
  expect(leccionMateria.safeParse({ ...datos, materia: 'FP36' }).success).toBe(true);
  expect(leccionMateria.safeParse({ ...datos, materia: 'FI40' }).success).toBe(true);
  expect(leccionMateria.safeParse({ ...datos, materia: 'FA09' }).success).toBe(true);
  expect(leccionMateria.safeParse({ ...datos, materia: 'FP38' }).success).toBe(true);
  expect(leccionRuta.safeParse({ ...datos, ruta: 'fundamentos' }).success).toBe(true);
  expect(leccionMateria.safeParse({ ...datos, ruta: 'fundamentos' }).success).toBe(false);
  expect(leccionRuta.safeParse({ ...datos, ruta: 'inventada', estado: 'publicada' }).success).toBe(false);
});
