import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const RAIZ_MATERIAS = join(process.cwd(), 'src', 'content', 'materias');
const MATERIAS_BLOQUES_4_5 = [
  'fa08',
  'fi40',
  'fi41',
  'fo21',
  'fp36',
  'fp37',
  'fa09',
  'fi42',
  'fi43',
  'fi44',
  'fi45',
  'fp38',
] as const;

describe('G-40: proyectos finales y bancos de preguntas en bloques 4 y 5', () => {
  it('las 12 materias de bloques 4 y 5 tienen indice.mdx con proyecto final paso a paso y criterios de evaluacion', () => {
    for (const clave of MATERIAS_BLOQUES_4_5) {
      const rutaIndice = join(RAIZ_MATERIAS, clave, 'indice.mdx');
      expect(existsSync(rutaIndice), `Falta indice.mdx para ${clave}`).toBe(true);
      const contenido = readFileSync(rutaIndice, 'utf8');
      expect(contenido, `${clave}/indice.mdx debe incluir ## Proyecto final`).toMatch(
        /^##\s+Proyecto final\b/m,
      );
      expect(contenido, `${clave}/indice.mdx debe incluir ### Paso a paso`).toMatch(
        /^###\s+Paso a paso\b/m,
      );
      expect(contenido, `${clave}/indice.mdx debe incluir ### Criterios de evaluación`).toMatch(
        /^###\s+Criterios de evaluación\b/m,
      );
    }
  });

  it('toda materia de bloques 4 y 5 con lecciones publicadas tiene al menos 20 <Pregunta>', () => {
    for (const clave of MATERIAS_BLOQUES_4_5) {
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
