export type AlgoritmoClasico = 'cesar' | 'vigenere';
export type ModoCifrado = 'cifrar' | 'descifrar';

export interface PasoCaracter {
  entrada: string;
  salida: string;
  desplazamiento: number;
  claveLetra?: string;
}

export interface FrecuenciaLetra {
  letra: string;
  conteo: number;
  porcentaje: number;
}

const ALFABETO = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

export function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
}

export function normalizarClaveVigenere(clave: string): string {
  const limpia = normalizarTexto(clave).replace(/[^A-Z]/g, '');
  return limpia.length > 0 ? limpia : 'CLAVE';
}

export function transformarTextoClasico(
  texto: string,
  algoritmo: AlgoritmoClasico,
  modo: ModoCifrado,
  desplazamientoCesar: number,
  claveVigenere: string,
): { resultado: string; pasos: PasoCaracter[] } {
  const limpio = normalizarTexto(texto);
  const clave = normalizarClaveVigenere(claveVigenere);
  const desplazamientoSeguro = ((Math.trunc(desplazamientoCesar) % 26) + 26) % 26;
  const signo = modo === 'cifrar' ? 1 : -1;

  let resultado = '';
  const pasos: PasoCaracter[] = [];
  let indiceClave = 0;

  for (const ch of limpio) {
    const pos = ALFABETO.indexOf(ch);
    if (pos === -1) {
      resultado += ch;
      continue;
    }

    let desp = desplazamientoSeguro;
    let claveLetra: string | undefined;

    if (algoritmo === 'vigenere') {
      claveLetra = clave[indiceClave % clave.length];
      desp = ALFABETO.indexOf(claveLetra);
      indiceClave += 1;
    }

    const nuevaPos = (((pos + signo * desp) % 26) + 26) % 26;
    const salida = ALFABETO[nuevaPos];
    resultado += salida;

    if (pasos.length < 16) {
      pasos.push({
        entrada: ch,
        salida,
        desplazamiento: desp,
        claveLetra,
      });
    }
  }

  return { resultado, pasos };
}

export function calcularFrecuencias(texto: string): FrecuenciaLetra[] {
  const limpio = normalizarTexto(texto).replace(/[^A-Z]/g, '');
  if (limpio.length === 0) return [];

  const conteos = new Map<string, number>();
  for (const ch of limpio) {
    conteos.set(ch, (conteos.get(ch) ?? 0) + 1);
  }

  return [...conteos.entries()]
    .map(([letra, conteo]) => ({
      letra,
      conteo,
      porcentaje: Math.round((conteo / limpio.length) * 100),
    }))
    .sort((a, b) => b.conteo - a.conteo || a.letra.localeCompare(b.letra))
    .slice(0, 6);
}
