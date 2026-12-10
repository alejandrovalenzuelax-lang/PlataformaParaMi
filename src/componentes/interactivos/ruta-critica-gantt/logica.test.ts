import { describe, expect, test } from 'vitest';
import { calcularRutaCritica, estimarPert, TAREAS_INICIALES } from './logica';

describe('ruta-critica-gantt', () => {
  test('identifica la ruta crítica, duración total y holguras en el proyecto inicial', () => {
    const res = calcularRutaCritica(TAREAS_INICIALES);
    // T1 (3) -> T3 (6) -> T4 (5) -> T6 (3) = 17 días
    expect(res.duracionTotal).toBe(17);
    expect(res.rutaCritica).toEqual(['T1', 'T3', 'T4', 'T6']);
    const t2 = res.tareas.find((t) => t.id === 'T2')!;
    expect(t2.holgura).toBe(2);
    expect(t2.critica).toBe(false);
  });

  test('recalcula la ruta crítica cuando cambia la duración de una tarea paralela', () => {
    const modificadas = TAREAS_INICIALES.map((t) => (t.id === 'T2' ? { ...t, duracion: 9 } : t));
    const res = calcularRutaCritica(modificadas);
    // T1 (3) -> T2 (9) -> T4 (5) -> T6 (3) = 20 días
    expect(res.duracionTotal).toBe(20);
    expect(res.rutaCritica).toEqual(['T1', 'T2', 'T4', 'T6']);
  });

  test('calcula la estimación PERT (O + 4M + P) / 6', () => {
    expect(estimarPert(2, 5, 14)).toBe(6);
  });
});
