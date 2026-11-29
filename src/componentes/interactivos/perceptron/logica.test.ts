import { describe, expect, it } from 'vitest';
import {
  calcularExactitudPerceptron,
  calcularRectaFrontera,
  entrenarEpocaPerceptron,
  PUNTOS_INICIALES_PERCEPTRON,
} from './logica';

describe('perceptrón 2D', () => {
  it('converge a 100% de exactitud sobre un conjunto linealmente separable', () => {
    let pesos = { w1: 0.2, w2: -0.3, sesgo: 0.5 };
    for (let i = 0; i < 40; i++) {
      pesos = entrenarEpocaPerceptron(pesos, PUNTOS_INICIALES_PERCEPTRON, 0.05).pesos;
    }
    expect(calcularExactitudPerceptron(pesos, PUNTOS_INICIALES_PERCEPTRON)).toBe(100);
    expect(calcularRectaFrontera(pesos)).not.toBeNull();
  });

  it('devuelve null para la recta frontera cuando ambos pesos son cero', () => {
    expect(calcularRectaFrontera({ w1: 0, w2: 0, sesgo: 1 })).toBeNull();
  });
});
