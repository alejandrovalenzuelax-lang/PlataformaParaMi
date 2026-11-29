import { describe, expect, it } from 'vitest';
import { calcularGini, DATOS_ARBOL, entrenarArbol, obtenerHojas, predecirArbol } from './logica';

describe('árbol de decisión 2D', () => {
  it('calcula impureza Gini correctamente (0 en nodo puro, 0.5 en 50/50)', () => {
    expect(calcularGini([{ x: 1, y: 1, clase: 'A' }, { x: 2, y: 2, clase: 'A' }])).toBe(0);
    expect(calcularGini([{ x: 1, y: 1, clase: 'A' }, { x: 2, y: 2, clase: 'B' }])).toBeCloseTo(0.5);
  });

  it('divide los datos en regiones puras con profundidad 2', () => {
    const arbol = entrenarArbol(DATOS_ARBOL, 2);
    const hojas = obtenerHojas(arbol);
    expect(hojas.length).toBeGreaterThanOrEqual(2);
    for (const punto of DATOS_ARBOL) {
      expect(predecirArbol(arbol, punto.x, punto.y)).toBe(punto.clase);
    }
  });
});
