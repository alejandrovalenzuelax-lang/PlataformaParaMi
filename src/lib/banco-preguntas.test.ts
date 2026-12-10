import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { materias } from './materias';

const RAIZ_MATERIAS = join(process.cwd(), 'src', 'content', 'materias');
const clavesMaterias = Object.keys(materias);

describe('bancos de ejercicios y proyectos finales por materia', () => {
  it('cada materia tiene indice.mdx con proyecto final paso a paso y criterios de evaluacion', () => {
    for (const clave of clavesMaterias) {
      const rutaIndice = join(RAIZ_MATERIAS, clave, 'indice.mdx');
      expect(existsSync(rutaIndice), `Falta indice.mdx para ${clave}`).toBe(true);
      const contenido = readFileSync(rutaIndice, 'utf8');
      expect(contenido, `${clave}/indice.mdx debe incluir sección de Proyecto final`).toMatch(
        /^##\s+Proyecto final\b/m,
      );
      expect(contenido, `${clave}/indice.mdx debe incluir Paso a paso`).toMatch(
        /^###\s+Paso a paso\b/m,
      );
      expect(contenido, `${clave}/indice.mdx debe incluir Criterios de evaluación`).toMatch(
        /^###\s+Criterios de evaluación\b/m,
      );
    }
  });

  it('cada materia con lecciones escritas tiene al menos 20 preguntas para /practicar', () => {
    for (const clave of clavesMaterias) {
      const carpeta = join(RAIZ_MATERIAS, clave);
      const lecciones = readdirSync(carpeta).filter(
        (archivo) => archivo.endsWith('.mdx') && archivo !== 'indice.mdx',
      );
      if (lecciones.length === 0) continue;

      const totalPreguntas = lecciones.reduce((acumulado, archivo) => {
        const contenido = readFileSync(join(carpeta, archivo), 'utf8');
        const coincidencias = contenido.match(/<Pregunta\b/g);
        return acumulado + (coincidencias ? coincidencias.length : 0);
      }, 0);

      expect(
        totalPreguntas,
        `${clave.toUpperCase()} tiene solo ${totalPreguntas} <Pregunta> (mínimo 20)`,
      ).toBeGreaterThanOrEqual(20);
    }
  });
});
