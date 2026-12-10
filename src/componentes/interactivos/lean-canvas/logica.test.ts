import { describe, expect, it } from 'vitest';
import {
  BLOQUES_LEAN_CANVAS,
  PLANTILLAS_CANVAS,
  calcularPuntoEquilibrio,
  contarBloquesCompletos,
} from './logica';

describe('lean-canvas logica', () => {
  it('calcula punto de equilibrio exacto y entero con margen positivo', () => {
    const res = calcularPuntoEquilibrio({
      costosFijosMensuales: 2400,
      costoVariableUnitario: 450,
      precioVentaUnitario: 1650,
      unidadesMetaMes: 4,
    });

    expect(res.viable).toBe(true);
    expect(res.margenContribucion).toBe(1200);
    expect(res.unidadesEquilibrioExactas).toBe(2);
    expect(res.unidadesEquilibrioEnteras).toBe(2);
    expect(res.ingresoEquilibrio).toBe(3300);
    expect(res.utilidadEnMeta).toBe(2400);
    expect(res.estadoMeta).toBe('ganancia');
  });

  it('redondea hacia arriba las unidades enteras necesarias', () => {
    const res = calcularPuntoEquilibrio({
      costosFijosMensuales: 2500,
      costoVariableUnitario: 200,
      precioVentaUnitario: 1000,
      unidadesMetaMes: 3,
    });

    expect(res.viable).toBe(true);
    expect(res.unidadesEquilibrioExactas).toBeCloseTo(3.125);
    expect(res.unidadesEquilibrioEnteras).toBe(4);
    expect(res.estadoMeta).toBe('perdida');
    expect(res.utilidadEnMeta).toBe(-100);
  });

  it('marca como inviable cuando el precio no supera el costo variable', () => {
    const res = calcularPuntoEquilibrio({
      costosFijosMensuales: 1000,
      costoVariableUnitario: 500,
      precioVentaUnitario: 500,
      unidadesMetaMes: 10,
    });

    expect(res.viable).toBe(false);
    expect(res.unidadesEquilibrioEnteras).toBeNull();
    expect(res.estadoMeta).toBe('inviable');
  });

  it('sanea entradas negativas a cero', () => {
    const res = calcularPuntoEquilibrio({
      costosFijosMensuales: -500,
      costoVariableUnitario: -10,
      precioVentaUnitario: 100,
      unidadesMetaMes: 2,
    });

    expect(res.viable).toBe(true);
    expect(res.unidadesEquilibrioEnteras).toBe(0);
    expect(res.utilidadEnMeta).toBe(200);
  });

  it('cuenta los 9 bloques completos en la plantilla de ejemplo A', () => {
    expect(BLOQUES_LEAN_CANVAS).toHaveLength(9);
    expect(contarBloquesCompletos(PLANTILLAS_CANVAS[0].canvas)).toBe(9);
    expect(contarBloquesCompletos(PLANTILLAS_CANVAS[2].canvas)).toBe(0);
  });
});
