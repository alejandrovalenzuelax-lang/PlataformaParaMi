import type { Bit } from '../compuertas-logicas/logica';

export type Bits4 = [Bit, Bit, Bit, Bit]; // [MSB (8), 4, 2, LSB (1)]

export type OperacionAlu = 'SUMAR' | 'RESTAR' | 'AND' | 'OR' | 'XOR' | 'NOT_A';

export interface PasoSumador {
  indiceBit: number; // 0 = LSB, 3 = MSB
  a: Bit;
  b: Bit;
  acarreoEntrada: Bit;
  suma: Bit;
  acarreoSalida: Bit;
}

export interface BanderasAlu {
  cero: boolean; // Z
  acarreo: boolean; // C
  negativo: boolean; // N (bit de signo en complemento a 2)
  desbordamiento: boolean; // V (overflow con signo)
}

export interface ResultadoAlu {
  operacion: OperacionAlu;
  resultado: Bits4;
  valorSinSigno: number;
  valorConSigno: number;
  pasosSumador: PasoSumador[]; // ordenados de LSB (0) a MSB (3)
  banderas: BanderasAlu;
}

export function bitsANumero(bits: Bits4): number {
  return bits[0] * 8 + bits[1] * 4 + bits[2] * 2 + bits[3];
}

export function bitsAConSigno(bits: Bits4): number {
  const sinSigno = bitsANumero(bits);
  return bits[0] === 1 ? sinSigno - 16 : sinSigno;
}

export function numeroABits(n: number): Bits4 {
  const v = ((n % 16) + 16) % 16;
  return [
    ((v >> 3) & 1) as Bit,
    ((v >> 2) & 1) as Bit,
    ((v >> 1) & 1) as Bit,
    (v & 1) as Bit,
  ];
}

export function sumadorCompleto(a: Bit, b: Bit, acarreoEntrada: Bit): { suma: Bit; acarreoSalida: Bit } {
  const total = a + b + acarreoEntrada;
  return {
    suma: (total & 1) as Bit,
    acarreoSalida: (total >= 2 ? 1 : 0) as Bit,
  };
}

export function ejecutarAlu(a: Bits4, b: Bits4, operacion: OperacionAlu): ResultadoAlu {
  const pasosSumador: PasoSumador[] = [];
  let resultado: Bits4 = [0, 0, 0, 0];
  let acarreo = false;
  let desbordamiento = false;

  if (operacion === 'SUMAR' || operacion === 'RESTAR') {
    const bEfectivo: Bits4 =
      operacion === 'RESTAR'
        ? ([b[0] ^ 1, b[1] ^ 1, b[2] ^ 1, b[3] ^ 1] as Bits4)
        : b;
    let cIn: Bit = operacion === 'RESTAR' ? 1 : 0;
    const salidaTmp: Bit[] = [0, 0, 0, 0];

    for (let pos = 3; pos >= 0; pos--) {
      const bitA = a[pos];
      const bitB = bEfectivo[pos];
      const { suma, acarreoSalida } = sumadorCompleto(bitA, bitB, cIn);
      salidaTmp[pos] = suma;
      pasosSumador.push({
        indiceBit: 3 - pos,
        a: bitA,
        b: bitB,
        acarreoEntrada: cIn,
        suma,
        acarreoSalida,
      });
      cIn = acarreoSalida;
    }

    resultado = salidaTmp as Bits4;
    const ultimoPaso = pasosSumador[3];
    acarreo = ultimoPaso.acarreoSalida === 1;
    // En complemento a dos, hay desbordamiento cuando el acarreo que entra al MSB difiere del que sale.
    desbordamiento = ultimoPaso.acarreoEntrada !== ultimoPaso.acarreoSalida;
  } else {
    const salidaTmp: Bit[] = [0, 0, 0, 0];
    for (let pos = 0; pos < 4; pos++) {
      if (operacion === 'AND') salidaTmp[pos] = (a[pos] & b[pos]) as Bit;
      else if (operacion === 'OR') salidaTmp[pos] = (a[pos] | b[pos]) as Bit;
      else if (operacion === 'XOR') salidaTmp[pos] = (a[pos] ^ b[pos]) as Bit;
      else salidaTmp[pos] = (a[pos] ^ 1) as Bit;
    }
    resultado = salidaTmp as Bits4;
  }

  const valorSinSigno = bitsANumero(resultado);
  const valorConSigno = bitsAConSigno(resultado);

  return {
    operacion,
    resultado,
    valorSinSigno,
    valorConSigno,
    pasosSumador,
    banderas: {
      cero: valorSinSigno === 0,
      acarreo,
      negativo: resultado[0] === 1,
      desbordamiento,
    },
  };
}
