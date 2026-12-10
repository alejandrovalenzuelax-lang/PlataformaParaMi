import { describe, expect, test } from 'vitest';
import { PROCESOS_EJEMPLO, simularPlanificacion } from './logica';

describe('planificador-procesos', () => {
  test('FCFS ejecuta en orden de llegada y calcula espera y retorno exactos', () => {
    const res = simularPlanificacion(PROCESOS_EJEMPLO, 'FCFS');
    expect(res.tiempoTotal).toBe(19);
    expect(res.segmentos.map((s) => s.proceso)).toEqual(['P1', 'P2', 'P3', 'P4']);
    // Esperas: P1=0, P2=8-1=7, P3=12-2=10, P4=14-3=11 -> promedio 7
    expect(res.esperaPromedio).toBe(7);
  });

  test('SJF reduce la espera promedio frente a FCFS eligiendo ráfagas más cortas', () => {
    const fcfs = simularPlanificacion(PROCESOS_EJEMPLO, 'FCFS');
    const sjf = simularPlanificacion(PROCESOS_EJEMPLO, 'SJF');
    expect(sjf.tiempoTotal).toBe(19);
    // P1 (0..8), luego entre P2(4), P3(2), P4(5) elige P3, P2, P4
    expect(sjf.segmentos.map((s) => s.proceso)).toEqual(['P1', 'P3', 'P2', 'P4']);
    expect(sjf.esperaPromedio).toBeLessThan(fcfs.esperaPromedio);
  });

  test('Round Robin reparte el CPU por quantum y completa todos los procesos', () => {
    const rr = simularPlanificacion(PROCESOS_EJEMPLO, 'RR', 2);
    expect(rr.tiempoTotal).toBe(19);
    expect(rr.segmentos.length).toBeGreaterThan(4);
    expect(rr.metricas.every((m) => m.espera >= 0 && m.retorno >= m.rafaga)).toBe(true);
  });
});
