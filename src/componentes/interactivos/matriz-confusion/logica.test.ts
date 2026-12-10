import { describe, expect, it } from 'vitest';
import {
  ESCENARIOS_CONFUSION,
  calcularMetricasConfusion,
  evaluarUmbral,
} from './logica';

describe('matriz-confusion / logica', () => {
  it('calcula exactitud, precisión, exhaustividad y F1 correctamente', () => {
    const m = calcularMetricasConfusion({ vp: 8, fp: 2, fn: 2, vn: 8 });
    expect(m.total).toBe(20);
    expect(m.exactitud).toBe(80);
    expect(m.precision).toBe(80);
    expect(m.exhaustividad).toBe(80);
    expect(m.f1).toBe(80);
  });

  it('evita divisiones entre cero cuando una fila o columna suma 0', () => {
    const m = calcularMetricasConfusion({ vp: 0, fp: 0, fn: 5, vn: 95 });
    expect(m.exactitud).toBe(95);
    expect(m.precision).toBe(0);
    expect(m.exhaustividad).toBe(0);
    expect(m.f1).toBe(0);
  });

  it('subir el umbral reduce falsos positivos y puede bajar exhaustividad', () => {
    const muestras = ESCENARIOS_CONFUSION[1].muestras;
    const bajo = calcularMetricasConfusion(evaluarUmbral(muestras, 0.3));
    const alto = calcularMetricasConfusion(evaluarUmbral(muestras, 0.8));
    expect(bajo.exhaustividad).toBeGreaterThanOrEqual(alto.exhaustividad);
    expect(alto.precision).toBeGreaterThanOrEqual(bajo.precision);
  });
});
