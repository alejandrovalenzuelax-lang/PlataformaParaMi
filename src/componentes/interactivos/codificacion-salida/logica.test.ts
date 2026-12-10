import { describe, expect, test } from 'vitest';
import { codificar, codificarAtributo, codificarHtml, codificarJs, codificarUrl, CONTEXTOS } from './logica';

describe('codificación de salida', () => {
  const dato = 'Café <b>"Ana"</b> & Luis';

  test('HTML: ninguna etiqueta sobrevive', () => {
    expect(codificarHtml(dato)).toBe('Café &lt;b&gt;"Ana"&lt;/b&gt; &amp; Luis');
    expect(codificarHtml(dato)).not.toMatch(/[<>]/);
  });

  test('atributo: tampoco sobreviven las comillas', () => {
    const resultado = codificarAtributo(dato + " l'x");
    expect(resultado).not.toMatch(/[<>"']/);
    expect(resultado).toContain('&quot;Ana&quot;');
    expect(resultado).toContain('l&#x27;x');
  });

  test('URL: los separadores dejan de separar', () => {
    expect(codificarUrl('a&b=c?d #e')).toBe('a%26b%3Dc%3Fd%20%23e');
  });

  test('JavaScript: cadena válida que no cierra <script>', () => {
    const resultado = codificarJs('</script> y "comillas"\u2028fin');
    expect(resultado).not.toMatch(/[<>\u2028]/);
    expect(JSON.parse(resultado)).toBe('</script> y "comillas"\u2028fin');
  });

  test('el texto normal no cambia en HTML', () => {
    expect(codificarHtml('Hola, mundo: 100% café')).toBe('Hola, mundo: 100% café');
  });

  test('cada contexto tiene su codificador', () => {
    for (const { id } of CONTEXTOS) expect(typeof codificar(dato, id)).toBe('string');
  });
});
