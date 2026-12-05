import { gzipSync } from 'node:zlib';
import { expect, it } from 'vitest';
import { medirJavascript } from './presupuesto-js';

it('suma JS comprimido, islas y dependencias una vez por página', () => {
  const html = `
    <script type="application/json">{"ignorado":true}</script>
    <script>console.log(42);</script>
    <script type="module" src="/_astro/pagina.js"></script>
    <link rel="modulepreload" href="/_astro/comun.js">
    <astro-island component-url="/_astro/ejercicio.js" renderer-url="/_astro/comun.js"></astro-island>
    <script src="https://ejemplo.invalid/no-local.js"></script>
  `;
  const modulos: Record<string, string> = {
    '/_astro/pagina.js': "import './comun.js';",
    '/_astro/comun.js': 'export const a = 1;',
    '/_astro/ejercicio.js': "import('./extra.js'); import('./three.module.A1.js');",
    '/_astro/extra.js': 'export default 0;',
  };
  const resultado = medirJavascript(html, '/materias/abc/01/', (ruta) => {
    if (!(ruta in modulos)) throw new Error(`Archivo inesperado: ${ruta}`);
    return modulos[ruta];
  });
  expect([...resultado.archivos.keys()]).toEqual(Object.keys(modulos));
  expect(resultado.bytes).toBe(gzipSync('console.log(42);').byteLength
    + Object.values(modulos).reduce((suma, texto) => suma + gzipSync(texto).byteLength, 0));
});

it('resuelve referencias relativas a la lección e informa archivos ausentes', () => {
  expect(() => medirJavascript('<script src="./ejemplo.js"></script>', '/ruta/ml/01/', (ruta) => {
    throw new Error(ruta);
  })).toThrow('/ruta/ml/01/ejemplo.js');
});
