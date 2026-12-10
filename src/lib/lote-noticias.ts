import type { Noticia } from './noticias';

const dia = 24 * 60 * 60 * 1000;

/**
 * Notas que se mandan a la página de noticias: sin duplicados, solo de los últimos `dias` días
 * contados desde la nota más reciente y como máximo `maximo`, primero las más nuevas.
 * Así la página no crece con cada lote que guarda el recolector (se conservan 30 días).
 */
export function loteReciente(notas: Noticia[], dias = 7, maximo = 150): Noticia[] {
  const ordenadas = [...notas].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.relevancia - a.relevancia);
  if (ordenadas.length === 0) return [];
  const desde = Date.parse(ordenadas[0].fecha) - dias * dia;
  const urls = new Set<string>();
  const lote: Noticia[] = [];
  for (const nota of ordenadas) {
    if (lote.length >= maximo) break;
    if (urls.has(nota.url) || Date.parse(nota.fecha) < desde) continue;
    urls.add(nota.url);
    lote.push(nota);
  }
  return lote;
}
