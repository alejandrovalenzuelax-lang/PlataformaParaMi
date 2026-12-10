import { describe, expect, test } from 'vitest';
import {
  armarTarjetasDeFalladas,
  barajarPreguntas,
  calcularResultadosPorUnidad,
  extraerPreguntasMdx,
  formatearTiempo,
} from './examenes';

const ejemploMdx = `
## Pruébalo

<Pregunta
  opciones={[
    "Opción A con \\"comillas\\"",
    "Opción B correcta",
    'Opción C con comillas simples',
  ]}
  correcta={1}
  explicacion={[
    "No es A.",
    "Sí es B porque explica el concepto.",
    "No es C.",
  ]}
>
  ¿Cuál es la **mejor** opción para \`HTTP\`?
</Pregunta>

<Pregunta
  opciones={["Verdadero", "Falso"]}
  correcta={0}
  explicacion={["Es verdadero.", "No es falso."]}
>
  ¿El bit tiene dos estados?
</Pregunta>
`;

describe('examenes', () => {
  test('extrae preguntas válidas desde MDX preservando opciones y limpiando formato', () => {
    const preguntas = extraerPreguntasMdx(ejemploMdx, {
      leccion: 'materias/fp27/01-intro',
      unidad: '1. Introducción',
      ordenUnidad: 1,
    });
    expect(preguntas).toHaveLength(2);
    expect(preguntas[0].enunciado).toBe('¿Cuál es la mejor opción para HTTP?');
    expect(preguntas[0].opciones).toEqual([
      'Opción A con "comillas"',
      'Opción B correcta',
      'Opción C con comillas simples',
    ]);
    expect(preguntas[0].correcta).toBe(1);
    expect(preguntas[1].id).toBe('materias/fp27/01-intro#p2');
  });

  test('baraja preguntas sin mutar el arreglo original', () => {
    const original = [1, 2, 3, 4, 5];
    const barajado = barajarPreguntas(original, () => 0);
    expect(original).toEqual([1, 2, 3, 4, 5]);
    expect(barajado).toEqual([2, 3, 4, 5, 1]);
  });

  test('calcula resultados por unidad y separa las falladas', () => {
    const p1 = extraerPreguntasMdx(ejemploMdx, {
      leccion: 'materias/fp27/01-intro',
      unidad: 'Unidad 1',
      ordenUnidad: 1,
    });
    const p2 = extraerPreguntasMdx(
      `<Pregunta opciones={["A", "B"]} correcta={1} explicacion={["No", "Sí"]}>Segunda unidad</Pregunta>`,
      { leccion: 'materias/fp27/02-cpu', unidad: 'Unidad 2', ordenUnidad: 2 },
    );
    const todas = [...p1, ...p2];

    const resultado = calcularResultadosPorUnidad(todas, {
      [p1[0].id]: 1, // acierto
      [p1[1].id]: 1, // fallo (correcta es 0)
      [p2[0].id]: 1, // acierto
    });

    expect(resultado.aciertos).toBe(2);
    expect(resultado.total).toBe(3);
    expect(resultado.falladas).toEqual([p1[1]]);
    expect(resultado.porUnidad).toEqual([
      { leccion: 'materias/fp27/01-intro', unidad: 'Unidad 1', ordenUnidad: 1, aciertos: 1, total: 2, porcentaje: 50 },
      { leccion: 'materias/fp27/02-cpu', unidad: 'Unidad 2', ordenUnidad: 2, aciertos: 1, total: 1, porcentaje: 100 },
    ]);
  });

  test('arma tarjetas para el repaso espaciado a partir de preguntas falladas', () => {
    const preguntas = extraerPreguntasMdx(ejemploMdx, {
      leccion: 'materias/fp27/01-intro',
      unidad: 'Unidad 1',
      ordenUnidad: 1,
    });
    const mapa = armarTarjetasDeFalladas([preguntas[0]]);
    const tarjetas = mapa.get('materias/fp27/01-intro');
    expect(tarjetas).toHaveLength(1);
    expect(tarjetas![0].frente).toBe('¿Cuál es la mejor opción para HTTP?');
    expect(tarjetas![0].reverso).toContain('Opción B correcta');
    expect(tarjetas![0].id).toBe('examen:materias/fp27/01-intro#p1');
  });

  test('formatea tiempo en mm:ss', () => {
    expect(formatearTiempo(0)).toBe('00:00');
    expect(formatearTiempo(65)).toBe('01:05');
    expect(formatearTiempo(600)).toBe('10:00');
  });
});
