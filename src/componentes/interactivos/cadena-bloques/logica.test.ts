import { describe, expect, it } from 'vitest';
import {
  crearCadenaInicial,
  minarBloque,
  sha256Sincrono,
  validarCadena,
} from './logica';

describe('cadena de bloques minima', () => {
  it('calcula el vector oficial de prueba de SHA-256 para "abc"', () => {
    expect(sha256Sincrono('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    );
  });

  it('crea una cadena inicial valida y detecta manipulacion en cascada', () => {
    const cadena = crearCadenaInicial(2);
    const inicial = validarCadena(cadena, 2);
    expect(inicial.every((e) => e.valido)).toBe(true);

    const alterada = cadena.map((b, idx) =>
      idx === 1 ? { ...b, datos: 'Constancia #101 alterada sin permiso' } : b,
    );
    const evaluada = validarCadena(alterada, 2);
    expect(evaluada[0].valido).toBe(true);
    expect(evaluada[1].valido).toBe(false);
    expect(evaluada[2].valido).toBe(false);
  });

  it('permite reminar un bloque para restaurar su prueba de trabajo', () => {
    const b0 = minarBloque(0, 'Registro de prueba', '0'.repeat(64), 2);
    expect(b0.hash.startsWith('00')).toBe(true);
  });
});
