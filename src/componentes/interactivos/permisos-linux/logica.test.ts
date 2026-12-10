import { describe, expect, test } from 'vitest';
import { aOctal, aSimbolico, avisos, desdeOctal, digito, permisosVacios } from './logica';

describe('permisos de Linux', () => {
  test('suma 4, 2 y 1 por clase', () => {
    expect(digito({ leer: true, escribir: true, ejecutar: true })).toBe(7);
    expect(digito({ leer: true, escribir: false, ejecutar: true })).toBe(5);
    expect(digito({ leer: false, escribir: false, ejecutar: false })).toBe(0);
  });

  test('convierte entre octal y simbólico', () => {
    const permisos = desdeOctal('750')!;
    expect(aOctal(permisos)).toBe('750');
    expect(aSimbolico(permisos)).toBe('rwxr-x---');
    expect(aSimbolico(desdeOctal('644')!)).toBe('rw-r--r--');
    expect(aSimbolico(desdeOctal('600')!)).toBe('rw-------');
  });

  test('ida y vuelta para los 512 valores', () => {
    for (let valor = 0; valor < 512; valor++) {
      const octal = valor.toString(8).padStart(3, '0');
      expect(aOctal(desdeOctal(octal)!)).toBe(octal);
    }
  });

  test('rechaza lo que no son tres dígitos octales', () => {
    for (const texto of ['', '64', '6440', '800', 'abc', '7 5 0']) expect(desdeOctal(texto)).toBeNull();
  });

  test('avisa del riesgo', () => {
    expect(avisos(desdeOctal('600')!)).toEqual([]);
    expect(avisos(desdeOctal('777')!).map(({ id }) => id)).toEqual(['otros-escriben', 'otros-leen']);
    expect(avisos(desdeOctal('664')!).map(({ id }) => id)).toEqual(['grupo-escribe', 'otros-leen']);
    expect(avisos(permisosVacios()).map(({ id }) => id)).toEqual(['dueno-sin-lectura']);
  });
});
