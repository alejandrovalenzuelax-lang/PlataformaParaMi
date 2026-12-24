import { imagenDe } from '../../src/lib/noticias.ts';
import type { Entrada, Fuente } from '../../src/lib/noticias.ts';
import { descargarTexto } from './red.ts';

// Último recurso de G-45: si el feed no trae imagen, se lee solo el inicio de la
// página de la nota (tope de 256 KB, 6 s) y se toma su `og:image`. Solo se consultan
// páginas del mismo sitio que el feed de fuentes.json, y como máximo `maximo` por corrida.

const sufijosCompuestos = new Set(['com', 'co', 'org', 'gob', 'gov', 'net', 'edu', 'ac']);

/** Dominio base aproximado: `www.eluniversal.com.mx` → `eluniversal.com.mx`; `feeds.bbci.co.uk` → `bbci.co.uk`. */
export function dominioBase(host: string) {
  const partes = host.toLowerCase().split('.');
  const largo = partes.length >= 3 && sufijosCompuestos.has(partes.at(-2)!) ? 3 : 2;
  return partes.slice(-largo).join('.');
}

export function mismoSitio(a: string, b: string) {
  try {
    return dominioBase(new URL(a).hostname) === dominioBase(new URL(b).hostname);
  } catch {
    return false;
  }
}

function decodificar(valor: string) {
  return valor
    .replace(/&quot;/g, '"')
    .replace(/&#0*39;|&apos;/g, "'")
    .replace(/&#x2F;/gi, '/')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function meta(html: string, propiedad: string) {
  for (const [etiqueta] of html.matchAll(/<meta\b[^>]*>/gi)) {
    const nombre = /\b(?:property|name)\s*=\s*["']([^"']+)["']/i.exec(etiqueta)?.[1];
    if (nombre?.toLowerCase() !== propiedad) continue;
    const contenido = /\bcontent\s*=\s*"([^"]*)"|\bcontent\s*=\s*'([^']*)'/i.exec(etiqueta);
    const valor = contenido?.[1] ?? contenido?.[2];
    if (valor) return decodificar(valor.trim());
  }
  return undefined;
}

export function extraerOgImage(html: string) {
  const cabecera = html.split(/<\/head>/i)[0];
  const url = meta(cabecera, 'og:image:secure_url') ?? meta(cabecera, 'og:image');
  return url ? { url, alt: meta(cabecera, 'og:image:alt') } : undefined;
}

/** Completa en su lugar la imagen de las entradas que no la traen del feed. */
export async function completarImagenes(
  entradas: Entrada[],
  fuentes: Fuente[],
  solicitar: typeof fetch = fetch,
  maximo = 60,
) {
  const sitios = new Map(fuentes.map(({ nombre, url }) => [nombre, url]));
  const pendientes = entradas.filter((entrada) => {
    const feed = sitios.get(entrada.fuente);
    return !entrada.imagen && feed && mismoSitio(entrada.url, feed);
  }).slice(0, maximo);

  const trabajar = async () => {
    for (let entrada = pendientes.shift(); entrada; entrada = pendientes.shift()) {
      try {
        const html = await descargarTexto(entrada.url, {
          headers: { 'user-agent': 'PlataformaParaMi/1.0 (RSS)', accept: 'text/html' },
        }, 256 * 1024, solicitar, { tiempo: 6_000, truncar: true });
        const og = extraerOgImage(html);
        const imagen = og && imagenDe(og.url, entrada.url, og.alt, entrada.titulo, entrada.fuente);
        if (imagen) entrada.imagen = imagen;
      } catch {
        // Sin imagen: la tarjeta se muestra sin ella.
      }
    }
  };
  await Promise.all(Array.from({ length: 4 }, trabajar));
  return entradas;
}
