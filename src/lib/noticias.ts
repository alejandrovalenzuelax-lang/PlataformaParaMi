import { parseFeed } from '@rowanmanning/feed-parser';
import { convert } from 'html-to-text';
import type { z } from 'astro/zod';
import type { noticia } from './esquemas.ts';
import filtros from '../../scripts/noticias/filtros.json' with { type: 'json' };

export type Noticia = z.infer<typeof noticia>;
export type Fuente = {
  nombre: string;
  categoria: Noticia['categoria'];
  url: string;
  requiere_tema?: keyof typeof filtros.temas;
};
export type Entrada = Omit<Noticia, 'resumen'> & { descripcion: string };
export type Imagen = NonNullable<Noticia['imagen']>;
export type Contraste = NonNullable<Noticia['contraste']>;

const hora = 60 * 60 * 1000;
const palabrasVacias = new Set(['de', 'el', 'la', 'los', 'las', 'un', 'una', 'the', 'a', 'an', 'and', 'y', 'for', 'para']);
// Para comparar hechos: además de las anteriores, artículos, preposiciones y verbos de relleno.
const relleno = new Set([...palabrasVacias, 'del', 'al', 'en', 'con', 'por', 'que', 'se', 'su', 'sus', 'es', 'son', 'lo', 'le',
  'les', 'como', 'mas', 'pero', 'sin', 'sobre', 'tras', 'ante', 'entre', 'hasta', 'desde', 'este', 'esta', 'estos', 'estas',
  'ese', 'esa', 'of', 'to', 'in', 'on', 'at', 'by', 'with', 'from', 'is', 'are', 'was', 'its', 'it', 'as', 'new', 'nuevo',
  'nueva', 'asi', 'cuando', 'donde', 'quien', 'que', 'cual', 'muy', 'ya', 'no', 'si', 'ha', 'han', 'fue', 'ser', 'hay']);
const rastreador = /^(utm_.+|at_(campaign|medium|link_id|ptr_name|custom\d*)|maca|fbclid|gclid|dclid|mc_cid|mc_eid|igshid)$/i;

export function textoPlano(html: string) {
  // Algunos feeds escapan dos veces el CDATA y entregan "<![CDATA[…]]>" como texto.
  const sinCdata = html.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
  return convert(sinCdata, {
    wordwrap: false,
    selectors: [
      { selector: 'a', options: { ignoreHref: true } },
      { selector: 'img', format: 'skip' },
      { selector: 'script', format: 'skip' },
      { selector: 'style', format: 'skip' },
    ],
  }).replace(/\s+/g, ' ').trim();
}

export function recortar(texto: string, limite: number) {
  const caracteres = Array.from(texto);
  if (caracteres.length <= limite) return texto;
  const corte = caracteres.slice(0, limite - 1).join('');
  const espacio = corte.lastIndexOf(' ');
  return (espacio >= corte.length * 0.75 ? corte.slice(0, espacio) : corte).trimEnd() + '…';
}

function normalizar(texto: string) {
  return texto.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function contiene(texto: string, termino: string) {
  return ` ${texto} `.includes(` ${normalizar(termino)} `);
}

export function canonizarUrl(enlace: string, origen: string) {
  try {
    const url = new URL(enlace, origen);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return;
    url.hash = '';
    for (const parametro of [...url.searchParams.keys()]) {
      if (rastreador.test(parametro)) url.searchParams.delete(parametro);
    }
    url.searchParams.sort();
    if (url.pathname.length > 1) url.pathname = url.pathname.replace(/\/+$/, '');
    return url.href;
  } catch {
    return;
  }
}

const secciones = new Set(filtros.secciones_descartadas.map(normalizar));
const prefijoOpinion = /^\s*(opini[oó]n|columna|editorial|tribuna)\s*[:|.\-–—]/i;

/** Columnas, opinión y secciones ajenas (deportes, espectáculos): por ruta, categoría o prefijo del título. */
export function esSeccionDescartada(url: string, categorias: string[], titulo: string) {
  const segmentos = new URL(url).pathname.split('/').map((segmento) => {
    try {
      return normalizar(decodeURIComponent(segmento));
    } catch {
      return normalizar(segmento);
    }
  });
  return segmentos.some((segmento) => secciones.has(segmento))
    || categorias.some((categoria) => secciones.has(normalizar(categoria)))
    || prefijoOpinion.test(titulo);
}

/** Solo `https`, sin usuario ni contraseña y sin parámetros de rastreo. */
export function limpiarImagen(enlace: string | null | undefined, origen: string) {
  if (!enlace) return;
  try {
    const url = new URL(enlace.trim(), origen);
    if (url.protocol !== 'https:' || url.username || url.password) return;
    url.hash = '';
    // Solo se tocan los parámetros si hay rastreadores: los CDN de imágenes firman la consulta tal cual.
    const rastreadores = [...url.searchParams.keys()].filter((parametro) => rastreador.test(parametro));
    for (const parametro of rastreadores) url.searchParams.delete(parametro);
    return url.href;
  } catch {
    return;
  }
}

export function imagenDe(enlace: string | null | undefined, origen: string, alt: string | null | undefined, titulo: string, fuente: string): Imagen | undefined {
  const url = limpiarImagen(enlace, origen);
  if (!url) return;
  const descripcion = recortar(textoPlano(alt ?? ''), 200);
  return { url, alt: descripcion || `Imagen de la nota: ${titulo}`, credito: fuente };
}

function clasificar(texto: string, categoria: Noticia['categoria']): Noticia['categoria'] {
  if (categoria !== 'tecnologia') return categoria;
  if (['cve', 'ciberseguridad', 'cybersecurity', 'zero day'].some((tema) => contiene(texto, tema))) return 'ciberseguridad';
  if (['ia', 'ai', 'inteligencia artificial', 'artificial intelligence', 'machine learning'].some((tema) => contiene(texto, tema))) return 'ia';
  return categoria;
}

export function extraerNoticias(xml: string, fuente: Fuente, ahora: Date): Entrada[] {
  if (/<!\s*(?:DOCTYPE|ENTITY)\b/i.test(xml)) throw new Error('El feed contiene declaraciones XML prohibidas.');
  const entradas = parseFeed(xml).items.flatMap((item): Entrada[] => {
    const fecha = item.published ?? item.updated;
    const edad = fecha ? ahora.getTime() - fecha.getTime() : NaN;
    if (!fecha || !Number.isFinite(edad) || edad > 72 * hora || edad < 0) return [];

    const titulo = recortar(textoPlano(item.title ?? ''), 260);
    const descripcion = recortar(textoPlano(item.description ?? ''), 800);
    const url = item.url && canonizarUrl(item.url, fuente.url);
    if (!titulo || !url) return [];
    if (esSeccionDescartada(url, item.categories.map(({ term }) => term), titulo)) return [];
    const texto = normalizar(`${titulo} ${descripcion}`);

    if (filtros.descartar.some((frase) => contiene(texto, frase))) return [];
    if (fuente.requiere_tema && !filtros.temas[fuente.requiere_tema].some((tema) => contiene(texto, tema))) return [];

    const relevancia = filtros.relevancia.filter((tema) => contiene(texto, tema)).length * 10
      + Math.floor((72 * hora - edad) / (12 * hora));

    const imagen = imagenDe(item.image?.url, fuente.url, item.image?.title, titulo, fuente.nombre);

    return [{
      titulo,
      descripcion,
      url,
      categoria: clasificar(texto, fuente.categoria),
      fuente: fuente.nombre,
      fecha: fecha.toISOString(),
      tambien_en: [],
      relevancia,
      ...(imagen ? { imagen } : {}),
    }];
  });

  return entradas.sort(ordenar).slice(0, 5);
}

type Identidad = Pick<Noticia, 'url' | 'titulo' | 'fecha'>;
function tokens(titulo: string) {
  return new Set(normalizar(titulo).split(' ').filter((palabra) => palabra.length > 1 && !palabrasVacias.has(palabra)));
}

export function coinciden(a: Identidad, b: Identidad) {
  if (a.url === b.url) return true;
  if (Math.abs(Date.parse(a.fecha) - Date.parse(b.fecha)) > 48 * hora) return false;

  const izquierda = tokens(a.titulo);
  const derecha = tokens(b.titulo);
  const comunes = [...izquierda].filter((token) => derecha.has(token)).length;
  return comunes >= 4 && comunes / (izquierda.size + derecha.size - comunes) >= 0.75;
}

function textoDe(nota: { titulo: string; descripcion?: string; resumen?: string }) {
  return `${nota.titulo} ${nota.descripcion ?? nota.resumen ?? ''}`;
}

/** Nombres propios, siglas y cifras del título y la descripción, normalizados. */
export function entidades(texto: string) {
  const encontradas = new Set<string>();
  for (const [palabra] of texto.matchAll(/\p{Lu}[\p{L}\p{M}]+|\d[\d.,]*\d%?|\d+%/gu)) {
    const limpia = normalizar(palabra);
    if (limpia.length > 1 && !relleno.has(limpia)) encontradas.add(limpia);
  }
  return encontradas;
}

/** Entidades que aparecen en muchas notas del lote (México, Gobierno, 2026…): no sirven para distinguir hechos. */
export function entidadesFrecuentes(notas: { titulo: string; descripcion?: string; resumen?: string }[], proporcion = 0.2) {
  const cuenta = new Map<string, number>();
  for (const nota of notas) for (const entidad of entidades(textoDe(nota))) cuenta.set(entidad, (cuenta.get(entidad) ?? 0) + 1);
  const tope = Math.max(5, Math.ceil(notas.length * proporcion));
  return new Set([...cuenta].filter(([, veces]) => veces >= tope).map(([entidad]) => entidad));
}

function terminos(titulo: string) {
  return new Set(normalizar(titulo).split(' ').filter((palabra) => palabra.length > 2 && !relleno.has(palabra)));
}

type Comparable = Identidad & { descripcion?: string; resumen?: string };

/**
 * Mismo hecho contado por fuentes distintas (G-44): en 48 h, con al menos dos entidades en común
 * que no sean de las frecuentes y parecido en el título (menos parecido si comparten cuatro o más).
 */
export function mismoHecho(a: Comparable, b: Comparable, frecuentes: Set<string> = new Set()) {
  if (coinciden(a, b)) return true;
  if (Math.abs(Date.parse(a.fecha) - Date.parse(b.fecha)) > 48 * hora) return false;

  const derecha = entidades(textoDe(b));
  const comunes = [...entidades(textoDe(a))].filter((entidad) => derecha.has(entidad) && !frecuentes.has(entidad)).length;
  if (comunes < 2) return false;

  const izquierda = terminos(a.titulo);
  const otros = terminos(b.titulo);
  const enComun = [...izquierda].filter((termino) => otros.has(termino)).length;
  const parecido = enComun / (izquierda.size + otros.size - enComun || 1);
  return parecido >= 0.12 || (comunes >= 4 && parecido > 0);
}

export function ordenar(a: Noticia | Entrada, b: Noticia | Entrada) {
  return b.relevancia - a.relevancia || b.fecha.localeCompare(a.fecha) || a.url.localeCompare(b.url);
}

type Agrupable = Pick<Noticia, 'url' | 'titulo' | 'fecha' | 'fuente' | 'tambien_en'>;
export function agrupar<T extends Agrupable>(
  entradas: T[],
  publicadas: Noticia[] = [],
  mismo: (a: T, b: T) => boolean = coinciden,
) {
  const agrupadas: T[] = [];
  for (const entrada of entradas) {
    if (publicadas.some((nota) => coinciden(nota, entrada) || nota.tambien_en.some(({ url }) => url === entrada.url))) continue;
    const repetida = agrupadas.find((nota) => mismo(nota, entrada) || nota.tambien_en.some(({ url }) => url === entrada.url)
      || entrada.tambien_en.some(({ url }) => url === nota.url));
    if (!repetida) {
      agrupadas.push({ ...entrada, tambien_en: [...entrada.tambien_en] });
      continue;
    }

    for (const alternativa of [{ fuente: entrada.fuente, url: entrada.url }, ...entrada.tambien_en]) {
      if (alternativa.fuente !== repetida.fuente && alternativa.url !== repetida.url
        && !repetida.tambien_en.some(({ url }) => url === alternativa.url)) {
        repetida.tambien_en.push(alternativa);
      }
    }
  }
  return agrupadas;
}
