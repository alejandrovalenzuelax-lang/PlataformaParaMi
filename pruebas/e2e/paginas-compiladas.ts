import { readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

export function paginasCompiladas(directorio = 'dist', incluirHtmlEstatico = false): string[] {
  return readdirSync(directorio, { withFileTypes: true }).flatMap((entrada) => {
    const archivo = join(directorio, entrada.name);
    if (entrada.isDirectory()) return paginasCompiladas(archivo, incluirHtmlEstatico);
    const ruta = relative('dist', directorio).split(sep).join('/');
    const prefijo = ruta ? `/${ruta}/` : '/';
    if (entrada.name === 'index.html') return [prefijo];
    if (incluirHtmlEstatico && entrada.name.endsWith('.html')) return [`${prefijo}${entrada.name}`];
    return [];
  });
}
