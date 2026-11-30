export type Bit = 0 | 1;

export type TipoCompuerta = 'AND' | 'OR' | 'NOT' | 'NAND' | 'NOR' | 'XOR' | 'XNOR';

export interface CompuertaInfo {
  tipo: TipoCompuerta;
  simbolo: string;
  descripcion: string;
  unaria: boolean;
}

export const COMPUERTAS: Record<TipoCompuerta, CompuertaInfo> = {
  AND: { tipo: 'AND', simbolo: 'A · B', descripcion: '1 solo si ambas entradas son 1', unaria: false },
  OR: { tipo: 'OR', simbolo: 'A + B', descripcion: '1 si al menos una entrada es 1', unaria: false },
  NOT: { tipo: 'NOT', simbolo: '¬A', descripcion: 'Invierte la entrada A', unaria: true },
  NAND: { tipo: 'NAND', simbolo: '¬(A · B)', descripcion: '0 solo si ambas entradas son 1', unaria: false },
  NOR: { tipo: 'NOR', simbolo: '¬(A + B)', descripcion: '1 solo si ambas entradas son 0', unaria: false },
  XOR: { tipo: 'XOR', simbolo: 'A ⊕ B', descripcion: '1 si las entradas son distintas', unaria: false },
  XNOR: { tipo: 'XNOR', simbolo: '¬(A ⊕ B)', descripcion: '1 si las entradas son iguales', unaria: false },
};

export interface CircuitoConfig {
  id: string;
  nombre: string;
  descripcion: string;
  compuerta1: TipoCompuerta;
  compuerta2: TipoCompuerta;
  compuertaSalida: TipoCompuerta;
  usaC: boolean;
}

export const CIRCUITOS_PREDEFINIDOS: CircuitoConfig[] = [
  {
    id: 'personalizado',
    nombre: 'Libre (2 etapas)',
    descripcion: 'Arma tu propio circuito combinando dos compuertas con una compuerta final.',
    compuerta1: 'AND',
    compuerta2: 'OR',
    compuertaSalida: 'XOR',
    usaC: true,
  },
  {
    id: 'paridad',
    nombre: 'Paridad de 3 bits',
    descripcion: 'Devuelve 1 cuando hay un número impar de unos en A, B y C.',
    compuerta1: 'XOR',
    compuerta2: 'NOT',
    compuertaSalida: 'XOR',
    usaC: true,
  },
  {
    id: 'mayoria',
    nombre: 'Detector de mayoría (A, B, C)',
    descripcion: 'Combina A·B y B+C para explorar cómo se encadenan compuertas.',
    compuerta1: 'AND',
    compuerta2: 'OR',
    compuertaSalida: 'AND',
    usaC: true,
  },
  {
    id: 'igualdad',
    nombre: 'Comparador simple',
    descripcion: 'Usa XNOR y AND para comprobar coincidencias entre las entradas.',
    compuerta1: 'XNOR',
    compuerta2: 'XNOR',
    compuertaSalida: 'AND',
    usaC: true,
  },
];

export function evaluarCompuerta(tipo: TipoCompuerta, a: Bit, b: Bit = 0): Bit {
  switch (tipo) {
    case 'AND':
      return a === 1 && b === 1 ? 1 : 0;
    case 'OR':
      return a === 1 || b === 1 ? 1 : 0;
    case 'NOT':
      return a === 1 ? 0 : 1;
    case 'NAND':
      return a === 1 && b === 1 ? 0 : 1;
    case 'NOR':
      return a === 0 && b === 0 ? 1 : 0;
    case 'XOR':
      return a !== b ? 1 : 0;
    case 'XNOR':
      return a === b ? 1 : 0;
  }
}

export interface ResultadoCircuito {
  intermedia1: Bit;
  intermedia2: Bit;
  salida: Bit;
}

/**
 * Evalúa un circuito de dos etapas:
 * - Compuerta 1 recibe (A, B)
 * - Compuerta 2 recibe (B, C) (o solo C si es NOT)
 * - Compuerta final recibe (intermedia1, intermedia2)
 */
export function evaluarCircuito(
  compuerta1: TipoCompuerta,
  compuerta2: TipoCompuerta,
  compuertaSalida: TipoCompuerta,
  a: Bit,
  b: Bit,
  c: Bit,
): ResultadoCircuito {
  const intermedia1 = evaluarCompuerta(compuerta1, a, b);
  const intermedia2 = compuerta2 === 'NOT' ? evaluarCompuerta('NOT', c) : evaluarCompuerta(compuerta2, b, c);
  const salida = evaluarCompuerta(compuertaSalida, intermedia1, intermedia2);
  return { intermedia1, intermedia2, salida };
}

export interface FilaTablaVerdad {
  a: Bit;
  b: Bit;
  c: Bit;
  intermedia1: Bit;
  intermedia2: Bit;
  salida: Bit;
}

export function generarTablaVerdad(
  compuerta1: TipoCompuerta,
  compuerta2: TipoCompuerta,
  compuertaSalida: TipoCompuerta,
): FilaTablaVerdad[] {
  const filas: FilaTablaVerdad[] = [];
  for (let i = 0; i < 8; i++) {
    const a = ((i >> 2) & 1) as Bit;
    const b = ((i >> 1) & 1) as Bit;
    const c = (i & 1) as Bit;
    const res = evaluarCircuito(compuerta1, compuerta2, compuertaSalida, a, b, c);
    filas.push({ a, b, c, ...res });
  }
  return filas;
}
