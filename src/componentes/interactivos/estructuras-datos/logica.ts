export type TipoEstructura = 'pila' | 'cola' | 'hash';

export const CAPACIDAD_HASH = 7;

export interface EntradaHash {
  clave: string;
  valor: string;
}

export interface ResultadoPaso<T> {
  estado: T;
  mensaje: string;
  indiceDestacado?: number;
}

export function apilar(pila: readonly string[], valor: string): ResultadoPaso<string[]> {
  const limpio = valor.trim();
  if (!limpio) {
    return { estado: [...pila], mensaje: 'Escribe un valor antes de apilar (push).' };
  }
  const siguiente = [...pila, limpio];
  return {
    estado: siguiente,
    mensaje: `push("${limpio}"): agregado en el tope (índice ${siguiente.length - 1}) en O(1).`,
    indiceDestacado: siguiente.length - 1,
  };
}

export function desapilar(pila: readonly string[]): ResultadoPaso<string[]> {
  if (pila.length === 0) {
    return { estado: [], mensaje: 'La pila está vacía: no se puede hacer pop.' };
  }
  const salido = pila[pila.length - 1];
  return {
    estado: pila.slice(0, -1),
    mensaje: `pop(): salió "${salido}" desde el tope (LIFO) en O(1).`,
  };
}

export function encolar(cola: readonly string[], valor: string): ResultadoPaso<string[]> {
  const limpio = valor.trim();
  if (!limpio) {
    return { estado: [...cola], mensaje: 'Escribe un valor antes de encolar (enqueue).' };
  }
  const siguiente = [...cola, limpio];
  return {
    estado: siguiente,
    mensaje: `enqueue("${limpio}"): agregado al final de la cola en O(1).`,
    indiceDestacado: siguiente.length - 1,
  };
}

export function desencolar(cola: readonly string[]): ResultadoPaso<string[]> {
  if (cola.length === 0) {
    return { estado: [], mensaje: 'La cola está vacía: no se puede hacer dequeue.' };
  }
  const salido = cola[0];
  return {
    estado: cola.slice(1),
    mensaje: `dequeue(): salió "${salido}" desde el frente (FIFO) en O(1).`,
  };
}

export function calcularIndiceHash(clave: string, capacidad: number = CAPACIDAD_HASH): number {
  let suma = 0;
  for (let i = 0; i < clave.length; i += 1) {
    suma += clave.charCodeAt(i);
  }
  return suma % capacidad;
}

export function crearTablaHashInicial(): EntradaHash[][] {
  const cubetas: EntradaHash[][] = Array.from({ length: CAPACIDAD_HASH }, () => []);
  const semillas: EntradaHash[] = [
    { clave: 'FP27', valor: 'Arquitectura' },
    { clave: 'FO18', valor: 'Ética' },
    { clave: 'FP25', valor: 'Ing. Software' },
  ];
  let actual = cubetas;
  for (const s of semillas) {
    actual = insertarEnHash(actual, s.clave, s.valor).estado;
  }
  return actual;
}

export function insertarEnHash(
  cubetas: readonly EntradaHash[][],
  clave: string,
  valor: string,
): ResultadoPaso<EntradaHash[][]> {
  const c = clave.trim();
  const v = valor.trim() || 'dato';
  if (!c) {
    return { estado: cubetas.map((b) => [...b]), mensaje: 'Escribe una clave para insertar en la tabla hash.' };
  }
  const indice = calcularIndiceHash(c, cubetas.length);
  const copia = cubetas.map((b) => [...b]);
  const existente = copia[indice].findIndex((e) => e.clave === c);
  if (existente >= 0) {
    copia[indice][existente] = { clave: c, valor: v };
    return {
      estado: copia,
      indiceDestacado: indice,
      mensaje: `hash("${c}") % ${cubetas.length} = ${indice}: clave actualizada en la cubeta ${indice}.`,
    };
  }
  const huboColision = copia[indice].length > 0;
  copia[indice].push({ clave: c, valor: v });
  return {
    estado: copia,
    indiceDestacado: indice,
    mensaje: huboColision
      ? `hash("${c}") % ${cubetas.length} = ${indice}: colisión resuelta por encadenamiento en cubeta ${indice}.`
      : `hash("${c}") % ${cubetas.length} = ${indice}: insertado directo en cubeta ${indice} en O(1) promedio.`,
  };
}

export function buscarEnHash(
  cubetas: readonly EntradaHash[][],
  clave: string,
): { encontrado: boolean; indice: number; mensaje: string } {
  const c = clave.trim();
  if (!c) {
    return { encontrado: false, indice: -1, mensaje: 'Escribe una clave para buscar.' };
  }
  const indice = calcularIndiceHash(c, cubetas.length);
  const entrada = cubetas[indice].find((e) => e.clave === c);
  if (entrada) {
    return {
      encontrado: true,
      indice,
      mensaje: `hash("${c}") % ${cubetas.length} = ${indice}: encontrado "${entrada.valor}" tras revisar ${cubetas[indice].length} elemento(s).`,
    };
  }
  return {
    encontrado: false,
    indice,
    mensaje: `hash("${c}") % ${cubetas.length} = ${indice}: la clave "${c}" no está en la cubeta ${indice}.`,
  };
}
