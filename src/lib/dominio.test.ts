import { describe, expect, test } from 'vitest';
import {
  calcularDominioCatalogo,
  calcularDominioLeccion,
  construirCalendario12Semanas,
  detectarMasDificil,
  resumirPorGrupo,
} from './dominio';
import type { LeccionPanel } from './dominio';

const leccionA: LeccionPanel = {
  id: 'materias/fp27/01',
  titulo: 'Bits y bytes',
  url: '/materias/fp27/01/',
  grupo: 'FP27',
  tipo: 'materia',
};

const leccionB: LeccionPanel = {
  id: 'ruta/fundamentos/01',
  titulo: 'La terminal',
  url: '/ruta/fundamentos/01/',
  grupo: 'Fundamentos',
  tipo: 'camino',
};

describe('dominio', () => {
  test('calcula dominio combinando 40 % lectura, 30 % aciertos y 30 % estabilidad FSRS', () => {
    const res = calcularDominioLeccion(
      leccionA,
      { leccion: leccionA.id, porcentaje: 100, vista: true },
      [{ id: '1', leccion: leccionA.id, pregunta: 'P1', aciertos: 3, intentos: 4 }],
      [{ id: 't1', leccion: leccionA.id, estado: { stability: 21, reps: 3, lapses: 0 } }],
    );
    // 0.4*100 + 0.3*75 + 0.3*100 = 40 + 22.5 + 30 = 92.5 -> 93
    expect(res.lectura).toBe(100);
    expect(res.aciertosPct).toBe(75);
    expect(res.memoriaPct).toBe(100);
    expect(res.dominio).toBe(93);
    expect(res.nivel).toBe('Dominada');
  });

  test('clasifica una lección sin datos como Sin iniciar', () => {
    const res = calcularDominioLeccion(leccionA, undefined, [], []);
    expect(res.dominio).toBe(0);
    expect(res.nivel).toBe('Sin iniciar');
  });

  test('resume avance y dominio por materia y camino', () => {
    const dominios = calcularDominioCatalogo(
      [leccionA, leccionB],
      [{ leccion: leccionA.id, porcentaje: 50, vista: true }],
      [],
      [],
    );
    const resumen = resumirPorGrupo(dominios);
    expect(resumen).toEqual([
      { grupo: 'FP27', tipo: 'materia', totalLecciones: 1, iniciadas: 1, dominadas: 0, avancePromedio: 50, dominioPromedio: 20 },
      { grupo: 'Fundamentos', tipo: 'camino', totalLecciones: 1, iniciadas: 0, dominadas: 0, avancePromedio: 0, dominioPromedio: 0 },
    ]);
  });

  test('construye calendario de 12 semanas (84 días) y calcula rachas', () => {
    const cal = construirCalendario12Semanas(
      ['2026-11-10', '2026-11-11', '2026-11-12', '2026-12-05', '2026-12-06'],
      '2026-12-06',
    );
    expect(cal.semanas).toHaveLength(12);
    expect(cal.semanas.every((s) => s.length === 7)).toBe(true);
    expect(cal.rachaActual).toBe(2);
    expect(cal.rachaMaxima).toBe(3);
    expect(cal.diasEstudiadosEnPeriodo).toHaveLength(5);
  });

  test('detecta las lecciones que más cuestan priorizando fallos y olvidos', () => {
    const dominios = calcularDominioCatalogo(
      [leccionA, leccionB],
      [
        { leccion: leccionA.id, porcentaje: 80, vista: true },
        { leccion: leccionB.id, porcentaje: 100, vista: true },
      ],
      [
        { id: 'r1', leccion: leccionA.id, pregunta: 'P1', aciertos: 1, intentos: 4 },
        { id: 'r2', leccion: leccionB.id, pregunta: 'P2', aciertos: 3, intentos: 3 },
      ],
      [
        { id: 't1', leccion: leccionA.id, estado: { stability: 2, reps: 2, lapses: 2 } },
        { id: 't2', leccion: leccionB.id, estado: { stability: 25, reps: 4, lapses: 0 } },
      ],
    );
    const dificiles = detectarMasDificil(dominios);
    expect(dificiles).toHaveLength(1);
    expect(dificiles[0].dominio.leccion.id).toBe(leccionA.id);
    expect(dificiles[0].fallos).toBe(3);
    expect(dificiles[0].motivo).toContain('3 fallos en preguntas');
    expect(dificiles[0].motivo).toContain('2 olvidos en tarjetas');
  });
});
