import { z } from 'astro/zod';
import { diasHasta } from './fechas-cursos.ts';

export interface RecursoAuditable {
  id: string;
  titulo: string;
  url: string;
  fecha_limite?: string;
  comprobado_el: string;
}

export function clasificarFechasRecursos(recursos: readonly RecursoAuditable[], ahora: Date) {
  return {
    vencidos: recursos.filter(({ fecha_limite }) => fecha_limite && diasHasta(fecha_limite, ahora) < 0),
    porComprobar: recursos.filter(({ comprobado_el }) => diasHasta(comprobado_el, ahora) < -90),
  };
}

export async function comprobarEnlaceRecurso(url: string, consultar = fetch, limiteMs = 8_000) {
  const signal = AbortSignal.timeout(limiteMs);
  try {
    const respuesta = await consultar(url, {
      headers: { 'user-agent': 'Mozilla/5.0' },
      signal,
    });
    await respuesta.body?.cancel().catch(() => undefined);
    return respuesta.ok ? undefined : `HTTP ${respuesta.status}`;
  } catch (error) {
    return signal.aborted || (error instanceof DOMException && error.name === 'TimeoutError')
      ? 'Tiempo de espera agotado'
      : 'Sin respuesta';
  }
}

export interface EnlaceCaido {
  url: string;
  motivo: string;
  paginas: string[];
}

const fallosLychee = z.record(z.string(), z.array(z.object({
  url: z.string(),
  status: z.object({ text: z.string() }),
}))).default({});
const reporteLychee = z.object({ error_map: fallosLychee, timeout_map: fallosLychee });

/** Reúne por URL los enlaces externos que lychee (--format json) no pudo abrir. */
export function enlacesCaidos(reporte: unknown): EnlaceCaido[] {
  const { error_map, timeout_map } = reporteLychee.parse(reporte);
  const porUrl = new Map<string, EnlaceCaido>();
  for (const [origen, fallos] of [...Object.entries(error_map), ...Object.entries(timeout_map)]) {
    const pagina = origen.replaceAll('\\', '/').replace(/^.*?dist\//, '/').replace(/index\.html$/, '');
    for (const { url, status } of fallos) {
      if (!/^https?:\/\//.test(url)) continue;
      const enlace = porUrl.get(url) ?? { url, motivo: status.text, paginas: [] };
      if (!enlace.paginas.includes(pagina)) enlace.paginas.push(pagina);
      porUrl.set(url, enlace);
    }
  }
  return [...porUrl.values()].sort((a, b) => a.url.localeCompare(b.url));
}

/** `undefined` significa que la revisión no se pudo hacer, no que todo esté bien. */
export function informeEnlacesExternos(caidos: readonly EnlaceCaido[] | undefined, maximo = 60) {
  if (!caidos) return '## Enlaces externos de lecciones y documentos\n\nNo se pudieron revisar en esta corrida.';
  const lineas = caidos.slice(0, maximo).map(({ url, motivo, paginas }) => {
    const mas = paginas.length > 3 ? ` y ${paginas.length - 3} más` : '';
    return `- <${url.replace(/[<>\s]/g, encodeURIComponent)}> · ${textoMarkdown(motivo)} · en ${paginas.slice(0, 3).map(textoMarkdown).join(', ')}${mas}`;
  });
  if (caidos.length > maximo) lineas.push(`- Y ${caidos.length - maximo} enlaces más.`);
  return [
    `## Enlaces externos de lecciones y documentos (${caidos.length})`,
    lineas.join('\n') || 'Sin hallazgos.',
    'Un sitio puede estar caído solo por un momento: ábrelo antes de cambiar el enlace.',
  ].join('\n\n');
}

function textoMarkdown(texto: string) {
  return texto.replace(/[\\`*_{}\[\]()<>#+!|@]/g, '\\$&');
}

export function informeMantenimientoRecursos(
  recursos: readonly RecursoAuditable[],
  fallos: ReadonlyMap<string, string>,
  hoy: string,
  ahora: Date,
) {
  const { vencidos, porComprobar } = clasificarFechasRecursos(recursos, ahora);
  const inaccesibles = recursos.filter(({ url }) => fallos.has(url));
  const lista = (items: readonly RecursoAuditable[], motivo: (item: RecursoAuditable) => string) =>
    items.length
      ? items.map((item) => `- ${textoMarkdown(item.titulo)} (${textoMarkdown(item.id)}) · ${motivo(item)} · <${new URL(item.url).href}>`).join('\n')
      : 'Sin hallazgos.';

  return [
    `Revisión del **${hoy}** (Ciudad de México). Se revisaron ${recursos.length} recursos.`,
    `## Vencidos (${vencidos.length})\n\n${lista(vencidos, ({ fecha_limite }) => `Venció el ${fecha_limite}`)}`,
    `## Sin comprobar en más de 90 días (${porComprobar.length})\n\n${lista(porComprobar, ({ comprobado_el }) => `Última comprobación: ${comprobado_el}`)}`,
    `## Enlaces inaccesibles (${inaccesibles.length})\n\n${lista(inaccesibles, ({ url }) => fallos.get(url)!)}`,
    'Los cambios al catálogo se hacen mediante un PR.',
  ].join('\n\n');
}
