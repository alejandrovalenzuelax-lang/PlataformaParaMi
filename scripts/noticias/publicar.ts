import { copyFile, lstat, mkdir, readdir, readFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Lo corre el job `publicar` de .github/workflows/noticias.yml, que tiene permiso de
// escritura y por eso no instala dependencias: solo usa módulos de Node. Revisa el
// artefacto que dejó el job `recolectar` y lo copia a src/content/noticias/.
// Ver S-01 en docs/SEGURIDAD.md.

export const NOMBRE_LOTE = /^\d{4}-\d{2}-\d{2}\.json$/;
export const TAMANO_MAXIMO = 512 * 1024;

export async function revisarLotes(origen: string): Promise<string[]> {
  const entradas = await readdir(origen, { withFileTypes: true });
  if (entradas.length === 0) throw new Error('El artefacto no trae lotes.');

  const nombres: string[] = [];
  for (const entrada of entradas) {
    if (!NOMBRE_LOTE.test(entrada.name)) throw new Error(`Archivo no permitido en el artefacto: ${entrada.name}`);
    const ruta = join(origen, entrada.name);
    const datos = await lstat(ruta);
    if (!datos.isFile()) throw new Error(`${entrada.name} no es un archivo normal.`);
    if (datos.size > TAMANO_MAXIMO) throw new Error(`${entrada.name} pasa de ${TAMANO_MAXIMO} bytes.`);

    let lote: unknown;
    try {
      lote = JSON.parse(await readFile(ruta, 'utf8'));
    } catch {
      throw new Error(`${entrada.name} no es JSON válido.`);
    }
    if (!lote || typeof lote !== 'object' || !Array.isArray((lote as { noticias?: unknown }).noticias)) {
      throw new Error(`${entrada.name} no tiene la forma { noticias: [...] }.`);
    }
    nombres.push(entrada.name);
  }
  return nombres.sort();
}

/** Deja en `destino` exactamente los lotes de `origen`; no toca otros archivos (como .gitkeep). */
export async function sincronizarLotes(origen: string, destino: string) {
  const nombres = await revisarLotes(origen);
  await mkdir(destino, { recursive: true });
  for (const nombre of await readdir(destino)) {
    if (NOMBRE_LOTE.test(nombre) && !nombres.includes(nombre)) await unlink(join(destino, nombre));
  }
  for (const nombre of nombres) await copyFile(join(origen, nombre), join(destino, nombre));
  return nombres;
}

if (import.meta.main) {
  const origen = process.argv[2];
  if (!origen) throw new Error('Uso: node scripts/noticias/publicar.ts <carpeta del artefacto>');
  const destino = fileURLToPath(new URL('../../src/content/noticias/', import.meta.url));
  const nombres = await sincronizarLotes(origen, destino);
  console.log(`${nombres.length} lotes revisados y copiados.`);
}
