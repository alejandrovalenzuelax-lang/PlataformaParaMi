import { describe, expect, it } from 'vitest';
import { calcularIntercambioDh, potenciaModular } from './logica';

describe('intercambio de llaves Diffie-Hellman', () => {
  it('calcula potencia modular exacta sin desbordamiento', () => {
    expect(potenciaModular(5, 6, 23)).toBe(8);
    expect(potenciaModular(5, 15, 23)).toBe(19);
    expect(potenciaModular(19, 6, 23)).toBe(2);
    expect(potenciaModular(8, 15, 23)).toBe(2);
  });

  it('produce la misma llave compartida para Ana y Beto', () => {
    const res = calcularIntercambioDh(23, 5, 6, 15);
    expect(res.publicaAna).toBe(8);
    expect(res.publicaBeto).toBe(19);
    expect(res.compartidaAna).toBe(2);
    expect(res.compartidaBeto).toBe(2);
    expect(res.coinciden).toBe(true);
  });

  it('funciona con otros primos seguros del catalogo', () => {
    const res = calcularIntercambioDh(257, 3, 41, 109);
    expect(res.coinciden).toBe(true);
    expect(res.compartidaAna).toBeGreaterThanOrEqual(0);
    expect(res.compartidaAna).toBeLessThan(257);
  });
});
