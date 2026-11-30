import { readdir, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const fechaLocal = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Mexico_City', dateStyle: 'short' });

export function loteVencido(nombre: string, ahora: Date) {
  if (!/^\d{4}-\d{2}-\d{2}\.json$/.test(nombre)) return false;
  const fecha = nombre.slice(0, 10);
  const tiempo = Date.parse(fecha);
  if (!Number.isFinite(tiempo) || new Date(tiempo).toISOString().slice(0, 10) !== fecha) return false;

  const hoy = new Date(fechaLocal.format(ahora));
  hoy.setUTCDate(hoy.getUTCDate() - 30);
  return tiempo < hoy.getTime();
}

async function retirarLotes() {
  const directorio = fileURLToPath(new URL('../../src/content/noticias/', import.meta.url));
  const ahora = new Date();
  const lotes = (await readdir(directorio, { withFileTypes: true }))
    .filter((entrada) => entrada.isFile() && loteVencido(entrada.name, ahora));
  for (const { name } of lotes) await unlink(join(directorio, name));
  console.log(`${lotes.length} lotes vencidos retirados.`);
}

if (import.meta.main) await retirarLotes();
