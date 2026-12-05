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
