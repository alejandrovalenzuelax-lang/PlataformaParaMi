export const CLASES = ['usuario', 'grupo', 'otros'] as const;
export const BITS = ['leer', 'escribir', 'ejecutar'] as const;

export type Clase = (typeof CLASES)[number];
export type Bit = (typeof BITS)[number];
export type Permisos = Record<Clase, Record<Bit, boolean>>;

const VALOR: Record<Bit, number> = { leer: 4, escribir: 2, ejecutar: 1 };
const LETRA: Record<Bit, string> = { leer: 'r', escribir: 'w', ejecutar: 'x' };

export function permisosVacios(): Permisos {
  return {
    usuario: { leer: false, escribir: false, ejecutar: false },
    grupo: { leer: false, escribir: false, ejecutar: false },
    otros: { leer: false, escribir: false, ejecutar: false },
  };
}

/** Dígito octal de una clase: leer 4, escribir 2, ejecutar 1. */
export function digito(bits: Record<Bit, boolean>): number {
  return BITS.reduce((suma, bit) => suma + (bits[bit] ? VALOR[bit] : 0), 0);
}

export function aOctal(permisos: Permisos): string {
  return CLASES.map((clase) => digito(permisos[clase])).join('');
}

/** Como lo muestra `ls -l` sin el primer carácter del tipo: `rwxr-x---`. */
export function aSimbolico(permisos: Permisos): string {
  return CLASES.map((clase) => BITS.map((bit) => (permisos[clase][bit] ? LETRA[bit] : '-')).join('')).join('');
}

/** Lee tres dígitos octales (`640`). Devuelve `null` si el texto no es válido. */
export function desdeOctal(texto: string): Permisos | null {
  if (!/^[0-7]{3}$/.test(texto.trim())) return null;
  const permisos = permisosVacios();
  [...texto.trim()].forEach((caracter, indice) => {
    const valor = Number(caracter);
    for (const bit of BITS) permisos[CLASES[indice]][bit] = (valor & VALOR[bit]) !== 0;
  });
  return permisos;
}

export type Aviso = { id: string; texto: string };

/** Señales de riesgo para un archivo común (no un directorio). */
export function avisos(permisos: Permisos): Aviso[] {
  const lista: Aviso[] = [];
  if (permisos.otros.escribir) {
    lista.push({ id: 'otros-escriben', texto: 'Cualquier usuario del sistema puede modificar el archivo.' });
  }
  if (permisos.grupo.escribir && !permisos.otros.escribir) {
    lista.push({ id: 'grupo-escribe', texto: 'Todo el grupo puede modificarlo: revisa quién está en ese grupo.' });
  }
  if (permisos.otros.leer) {
    lista.push({ id: 'otros-leen', texto: 'Cualquier usuario puede leerlo: no sirve para llaves, contraseñas ni archivos .env.' });
  }
  if (!permisos.usuario.leer) {
    lista.push({ id: 'dueno-sin-lectura', texto: 'Ni el dueño puede leerlo: casi nunca es lo que quieres.' });
  }
  return lista;
}
