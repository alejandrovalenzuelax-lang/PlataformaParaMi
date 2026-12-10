/** SHA-256 de un texto (UTF-8) en hexadecimal, con la Web Crypto API del navegador o de Node. */
export async function sha256Hex(texto: string): Promise<string> {
  const bytes = new TextEncoder().encode(texto);
  const resumen = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(resumen)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

/** Cuántos de los bits de dos resúmenes hexadecimales del mismo largo son distintos. */
export function bitsDistintos(a: string, b: string): number {
  if (a.length !== b.length || !/^[0-9a-f]*$/.test(a + b)) throw new Error('Se esperan dos resúmenes hexadecimales del mismo largo.');
  let distintos = 0;
  for (let i = 0; i < a.length; i++) {
    let diferencia = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    while (diferencia) {
      distintos += diferencia & 1;
      diferencia >>= 1;
    }
  }
  return distintos;
}

/** Marca, carácter por carácter, qué posiciones del resumen cambiaron. */
export function posicionesCambiadas(a: string, b: string): boolean[] {
  return [...a].map((caracter, indice) => caracter !== b[indice]);
}
