import { describe, expect, test } from 'vitest';
import {
  alternarPaso,
  calcularAvanceProyecto,
  obtenerProyectoPorSlug,
  proyectosPuente,
} from './proyectos';

describe('proyectos puente', () => {
  test('incluye los 5 proyectos puente de docs/RUTA.md con pasos y criterios', () => {
    expect(proyectosPuente).toHaveLength(5);
    for (const p of proyectosPuente) {
      expect(p.pasos.length).toBeGreaterThanOrEqual(5);
      expect(p.criteriosTerminado.length).toBeGreaterThanOrEqual(3);
      expect(p.recursos.length).toBeGreaterThanOrEqual(2);
    }
  });

  test('alterna pasos de verificación sin mutar el arreglo original', () => {
    const inicial = ['boceto'];
    const agregado = alternarPaso(inicial, 'entrevista');
    expect(inicial).toEqual(['boceto']);
    expect(agregado).toEqual(['boceto', 'entrevista']);
    expect(alternarPaso(agregado, 'boceto')).toEqual(['entrevista']);
  });

  test('calcula avance y estado terminado ignorando ids desconocidos', () => {
    const proyecto = obtenerProyectoPorSlug('sitios-para-negocios')!;
    const parcial = calcularAvanceProyecto(proyecto, [proyecto.pasos[0].id, 'id-inexistente']);
    expect(parcial.completados).toBe(1);
    expect(parcial.total).toBe(proyecto.pasos.length);
    expect(parcial.terminado).toBe(false);

    const completo = calcularAvanceProyecto(proyecto, proyecto.pasos.map((p) => p.id));
    expect(completo.porcentaje).toBe(100);
    expect(completo.terminado).toBe(true);
  });
});
