import { describe, expect, test } from 'vitest';
import { bitsDistintos, posicionesCambiadas, sha256Hex } from './logica';

describe('efecto avalancha', () => {
  test('coincide con los vectores conocidos de SHA-256', async () => {
    // Vectores de prueba de FIPS 180-4 (ejemplos de NIST): "" y "abc".
    expect(await sha256Hex('')).toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
    expect(await sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });

  test('el mismo texto da siempre el mismo resumen', async () => {
    expect(await sha256Hex('Café')).toBe(await sha256Hex('Café'));
  });

  test('una letra distinta cambia cerca de la mitad de los 256 bits', async () => {
    const a = await sha256Hex('Transferir 100 pesos a Ana');
    const b = await sha256Hex('Transferir 900 pesos a Ana');
    const distintos = bitsDistintos(a, b);
    expect(distintos).toBeGreaterThan(80);
    expect(distintos).toBeLessThan(176);
  });

  test('cuenta bits y posiciones', () => {
    expect(bitsDistintos('00', '00')).toBe(0);
    expect(bitsDistintos('0f', 'f0')).toBe(8);
    expect(bitsDistintos('a0', 'a1')).toBe(1);
    expect(posicionesCambiadas('abc', 'abd')).toEqual([false, false, true]);
    expect(() => bitsDistintos('ab', 'abc')).toThrow();
  });
});
