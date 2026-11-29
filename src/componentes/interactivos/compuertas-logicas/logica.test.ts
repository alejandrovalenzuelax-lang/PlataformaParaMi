import { describe, expect, it } from 'vitest';
import { evaluarCircuito, evaluarCompuerta, generarTablaVerdad } from './logica';

describe('compuertas lógicas', () => {
  it('evalúa correctamente las compuertas básicas', () => {
    expect(evaluarCompuerta('AND', 1, 1)).toBe(1);
    expect(evaluarCompuerta('AND', 1, 0)).toBe(0);
    expect(evaluarCompuerta('OR', 0, 1)).toBe(1);
    expect(evaluarCompuerta('OR', 0, 0)).toBe(0);
    expect(evaluarCompuerta('NOT', 1)).toBe(0);
    expect(evaluarCompuerta('NOT', 0)).toBe(1);
    expect(evaluarCompuerta('NAND', 1, 1)).toBe(0);
    expect(evaluarCompuerta('NOR', 0, 0)).toBe(1);
    expect(evaluarCompuerta('XOR', 1, 0)).toBe(1);
    expect(evaluarCompuerta('XOR', 1, 1)).toBe(0);
    expect(evaluarCompuerta('XNOR', 1, 1)).toBe(1);
  });

  it('evalúa un circuito encadenado de dos etapas', () => {
    // AND(1,1)=1, OR(1,0)=1, XOR(1,1)=0
    const res = evaluarCircuito('AND', 'OR', 'XOR', 1, 1, 0);
    expect(res).toEqual({ intermedia1: 1, intermedia2: 1, salida: 0 });
  });

  it('genera las 8 filas de la tabla de verdad', () => {
    const tabla = generarTablaVerdad('AND', 'OR', 'AND');
    expect(tabla).toHaveLength(8);
    expect(tabla[0]).toMatchObject({ a: 0, b: 0, c: 0, salida: 0 });
    expect(tabla[7]).toMatchObject({ a: 1, b: 1, c: 1, salida: 1 });
  });
});
