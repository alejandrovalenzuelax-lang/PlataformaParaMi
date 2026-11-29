import { describe, expect, it } from 'vitest';
import { ajustarMinimosCuadrados, calcularMse, DATOS_REGRESION, predecirLineal } from './logica';

describe('regresión lineal', () => {
  it('encuentra la recta de mínimos cuadrados con menor MSE que una recta arbitraria', () => {
    const optimo = ajustarMinimosCuadrados(DATOS_REGRESION);
    const mseOptimo = calcularMse(DATOS_REGRESION, optimo.pendiente, optimo.intercepto);
    const mseMalo = calcularMse(DATOS_REGRESION, 0.2, 4.0);

    expect(mseOptimo).toBeLessThan(0.1);
    expect(mseOptimo).toBeLessThan(mseMalo);
    expect(predecirLineal(2, 1, 3)).toBe(7);
  });
});
