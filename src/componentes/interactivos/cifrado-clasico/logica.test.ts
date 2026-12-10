import { describe, expect, it } from 'vitest';
import {
  calcularFrecuencias,
  normalizarClaveVigenere,
  transformarTextoClasico,
} from './logica';

describe('cifrado clasico (Cesar y Vigenere)', () => {
  it('cifra y descifra con Cesar de forma reversible', () => {
    const cifrado = transformarTextoClasico('Hola mundo', 'cesar', 'cifrar', 3, 'CLAVE');
    expect(cifrado.resultado).toBe('KROD PXQGR');
    const descifrado = transformarTextoClasico(cifrado.resultado, 'cesar', 'descifrar', 3, 'CLAVE');
    expect(descifrado.resultado).toBe('HOLA MUNDO');
  });

  it('cifra y descifra con Vigenere respetando espacios y acentos', () => {
    const cifrado = transformarTextoClasico('Ataque al amanecer', 'vigenere', 'cifrar', 0, 'SOL');
    expect(cifrado.resultado).toBe('SHLIIP SZ LEOYWQPJ');
    const descifrado = transformarTextoClasico(cifrado.resultado, 'vigenere', 'descifrar', 0, 'SOL');
    expect(descifrado.resultado).toBe('ATAQUE AL AMANECER');
  });

  it('usa clave de respaldo si la clave de Vigenere no tiene letras y calcula frecuencias', () => {
    expect(normalizarClaveVigenere('1234!')).toBe('CLAVE');
    const freq = calcularFrecuencias('AAABBC');
    expect(freq[0]).toEqual({ letra: 'A', conteo: 3, porcentaje: 50 });
  });
});
