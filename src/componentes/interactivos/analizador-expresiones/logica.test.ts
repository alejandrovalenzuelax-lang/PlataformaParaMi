import { describe, expect, it } from 'vitest';
import { analizarExpresion, disponerArbolSvg, tokenizar } from './logica';

describe('analizador-expresiones logica', () => {
  it('respeta precedencia de multiplicacion sobre suma', () => {
    const res = analizarExpresion('3 + 4 * 2');
    expect(res.error).toBeNull();
    expect(res.resultado).toBe(11);
    expect(res.notacionPolacaInversa).toBe('3 4 2 * +');
    expect(res.ast?.tipo).toBe('binario');
  });

  it('respeta parentesis y operadores unarios', () => {
    const conParen = analizarExpresion('(3 + 4) * 2');
    expect(conParen.resultado).toBe(14);
    expect(conParen.notacionPolacaInversa).toBe('3 4 + 2 *');

    const unario = analizarExpresion('-(4 + 2) * 3');
    expect(unario.resultado).toBe(-18);
  });

  it('detecta errores lexicos, sintacticos y division entre cero', () => {
    const lexico = analizarExpresion('3 + @');
    expect(lexico.faseError).toBe('lexico');
    expect(lexico.error).toContain('Carácter no reconocido');

    const sintactico = analizarExpresion('3 + * 2');
    expect(sintactico.faseError).toBe('sintactico');
    expect(sintactico.ast).toBeNull();

    const divCero = analizarExpresion('8 / (2 - 2)');
    expect(divCero.faseError).toBe('evaluacion');
    expect(divCero.error).toContain('División entre cero');
  });

  it('tokeniza numeros decimales y genera disposicion SVG del arbol', () => {
    const { tokens, error } = tokenizar('1.5 + 2.5');
    expect(error).toBeNull();
    expect(tokens.map((t) => t.tipo)).toEqual(['NUMERO', 'OP', 'NUMERO', 'FIN']);

    const res = analizarExpresion('1.5 + 2.5');
    expect(res.resultado).toBe(4);
    const disposicion = disponerArbolSvg(res.ast!);
    expect(disposicion.nodos).toHaveLength(3);
    expect(disposicion.aristas).toHaveLength(2);
  });
});
