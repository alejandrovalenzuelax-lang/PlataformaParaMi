import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { LIMITE_JS_COMPRIMIDO, medirJavascript } from '../../src/lib/presupuesto-js.ts';

const directorio = 'dist';
const lecciones = ['materias', 'ruta'].flatMap((coleccion) =>
  readdirSync(join(directorio, coleccion), { recursive: true, withFileTypes: true })
    .map((entrada) => join(entrada.parentPath, entrada.name).replaceAll('\\', '/'))
    .filter((archivo) => /^dist\/(materias|ruta)\/[^/]+\/[^/]+\/index\.html$/.test(archivo))
    .sort(),
);

if (lecciones.length === 0) throw new Error('No hay lecciones compiladas en dist. Ejecuta npm run build.');

const escalaKb = 1_000;
const modulos = new Map<string, string>();
function leerModulo(ruta: string) {
  const previo = modulos.get(ruta);
  if (previo !== undefined) return previo;
  const codigo = readFileSync(join(directorio, decodeURIComponent(ruta.slice(1))), 'utf8');
  modulos.set(ruta, codigo);
  return codigo;
}

for (const archivo of lecciones) {
  const ruta = archivo.slice(directorio.length, -'index.html'.length);
  const { bytes } = medirJavascript(readFileSync(archivo, 'utf8'), ruta, leerModulo);
  const lectura = `${ruta} · ${(bytes / escalaKb).toFixed(2)} KB gzip`;
  if (bytes > LIMITE_JS_COMPRIMIDO) {
    process.exitCode = 1;
    console.error(`${lectura} (límite de ${LIMITE_JS_COMPRIMIDO / escalaKb} KB)`);
  } else {
    console.log(lectura);
  }
}
