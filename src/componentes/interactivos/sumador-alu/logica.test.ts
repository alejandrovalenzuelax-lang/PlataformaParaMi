import { describe, expect, it } from 'vitest';
import { bitsAConSigno, bitsANumero, ejecutarAlu, numeroABits, sumadorCompleto } from './logica';

describe('sumador y ALU de 4 bits', () => {
  it('calcula correctamente el sumador completo de 1 bit', () => {
    expect(sumadorCompleto(1, 1, 1)).toEqual({ suma: 1, acarreoSalida: 1 });
    expect(sumadorCompleto(1, 0, 1)).toEqual({ suma: 0, acarreoSalida: 1 });
    expect(sumadorCompleto(0, 1, 0)).toEqual({ suma: 1, acarreoSalida: 0 });
  });

  it('suma con detección de acarreo y desbordamiento con signo', () => {
    // 5 + 3 = 8 (en 4 bits con signo: +5 + +3 = -8 -> desbordamiento V = true)
    const res = ejecutarAlu(numeroABits(5), numeroABits(3), 'SUMAR');
    expect(res.valorSinSigno).toBe(8);
    expect(res.valorConSigno).toBe(-8);
    expect(res.banderas.desbordamiento).toBe(true);
    expect(res.banderas.acarreo).toBe(false);

    // 15 + 1 = 0 con acarreo C = true y bandera cero Z = true
    const resCero = ejecutarAlu(numeroABits(15), numeroABits(1), 'SUMAR');
    expect(resCero.valorSinSigno).toBe(0);
    expect(resCero.banderas.cero).toBe(true);
    expect(resCero.banderas.acarreo).toBe(true);
  });

  it('resta usando complemento a dos y ejecuta operaciones lógicas', () => {
    const resta = ejecutarAlu(numeroABits(7), numeroABits(2), 'RESTAR');
    expect(resta.valorSinSigno).toBe(5);
    expect(bitsANumero(resta.resultado)).toBe(5);
    expect(bitsAConSigno(resta.resultado)).toBe(5);

    const xor = ejecutarAlu([1, 0, 1, 0], [1, 1, 0, 0], 'XOR');
    expect(xor.resultado).toEqual([0, 1, 1, 0]);

    const notA = ejecutarAlu([1, 0, 1, 0], [0, 0, 0, 0], 'NOT_A');
    expect(notA.resultado).toEqual([0, 1, 0, 1]);
  });
});
