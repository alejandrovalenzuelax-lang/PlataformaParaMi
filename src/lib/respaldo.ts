/** Bases de IndexedDB y sus almacenes. Si se agrega uno, va aquí para que entre al respaldo. */
export const bases = {
  'plataforma-para-mi': ['progreso', 'respuestas', 'tarjetas', 'dias'],
  'plataforma-para-mi-notas': ['notas'],
  'plataforma-para-mi-noticias': ['guardadas'],
} as const;

export type NombreBase = keyof typeof bases;
export type Datos = { [B in NombreBase]?: { [A in (typeof bases)[B][number]]?: unknown[] } };
export type Respaldo = { formato: 'plataforma-para-mi'; version: 1; exportado: string; preferencias?: unknown; datos: Datos };

const fechaIso = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;

export function armarRespaldo(datos: Datos, preferencias: unknown, ahora: Date): Respaldo {
  return { formato: 'plataforma-para-mi', version: 1, exportado: ahora.toISOString(), preferencias, datos };
}

/**
 * Lee un respaldo exportado y lo valida. Lanza un error con un mensaje para la
 * persona si el archivo no es un respaldo de esta plataforma.
 */
export function leerRespaldo(texto: string): Respaldo {
  let valor: unknown;
  try {
    valor = JSON.parse(texto);
  } catch {
    throw new Error('El archivo no es un JSON válido.');
  }
  if (!valor || typeof valor !== 'object') throw new Error('El archivo no es un respaldo de PlataformaParaMi.');
  const respaldo = valor as Partial<Respaldo>;
  if (respaldo.formato !== 'plataforma-para-mi' || respaldo.version !== 1 || !respaldo.datos || typeof respaldo.datos !== 'object') {
    throw new Error('El archivo no es un respaldo de PlataformaParaMi.');
  }

  const datos: Datos = {};
  for (const [base, almacenes] of Object.entries(respaldo.datos)) {
    if (!(base in bases)) throw new Error(`El respaldo trae una base desconocida: ${base}.`);
    if (!almacenes || typeof almacenes !== 'object') throw new Error(`La base ${base} no tiene un formato válido.`);
    const permitidos: readonly string[] = bases[base as NombreBase];
    const limpios: Record<string, unknown[]> = {};
    for (const [almacen, registros] of Object.entries(almacenes)) {
      if (!permitidos.includes(almacen)) throw new Error(`El respaldo trae un almacén desconocido: ${almacen}.`);
      if (!Array.isArray(registros) || registros.some((registro) => !registro || typeof registro !== 'object')) {
        throw new Error(`El almacén ${almacen} no tiene un formato válido.`);
      }
      limpios[almacen] = almacen === 'tarjetas' ? registros.map(revivirTarjeta) : registros;
    }
    (datos as Record<string, unknown>)[base] = limpios;
  }
  return { ...respaldo, datos } as Respaldo;
}

function revivirFechas(valor: unknown): unknown {
  if (typeof valor === 'string' && fechaIso.test(valor)) return new Date(valor);
  if (Array.isArray(valor)) return valor.map(revivirFechas);
  if (valor && typeof valor === 'object') {
    return Object.fromEntries(Object.entries(valor).map(([clave, interno]) => [clave, revivirFechas(interno)]));
  }
  return valor;
}

/**
 * JSON convierte las fechas en texto; el índice de vencimiento de las tarjetas
 * necesita objetos Date. Solo se reviven las fechas del estado de repaso, nunca
 * el texto de la tarjeta.
 */
export function revivirTarjeta(registro: unknown) {
  const tarjeta = registro as { estado?: unknown; ultimoRepaso?: unknown };
  return {
    ...tarjeta,
    ...(tarjeta.estado !== undefined && { estado: revivirFechas(tarjeta.estado) }),
    ...(tarjeta.ultimoRepaso !== undefined && { ultimoRepaso: revivirFechas(tarjeta.ultimoRepaso) }),
  };
}
