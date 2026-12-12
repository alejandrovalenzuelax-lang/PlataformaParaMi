import type { Contraste, Imagen, Noticia } from './noticias';

// Arma la parte de G-44 que no necesita modelo: "cómo lo cuenta cada fuente" (su propio
// título, con enlace), el estado "una sola fuente" y la imagen del grupo.

export type Miembro = Contraste['como_lo_cuenta'][number] & { imagen?: Imagen };
export type Analisis = Omit<Contraste, 'como_lo_cuenta'>;

/** Una fuente por línea: la nota principal primero y luego las de `tambien_en`, sin repetir fuente. */
export function miembrosDe(nota: Noticia, conocidos: Map<string, Miembro>): Miembro[] {
  const vistas = new Set<string>();
  const miembros: Miembro[] = [];
  for (const { fuente, url } of [{ fuente: nota.fuente, url: nota.url }, ...nota.tambien_en]) {
    if (vistas.has(fuente)) continue;
    const conocido = conocidos.get(url);
    const titulo = conocido?.titulo ?? (url === nota.url ? nota.titulo : undefined);
    if (!titulo) continue;
    vistas.add(fuente);
    miembros.push({
      fuente,
      url,
      titulo,
      ...(conocido?.extracto ? { extracto: conocido.extracto } : {}),
      ...(conocido?.imagen ? { imagen: conocido.imagen } : url === nota.url && nota.imagen ? { imagen: nota.imagen } : {}),
    });
  }
  return miembros;
}

export function contrasteBase(miembros: Miembro[]): Contraste {
  return {
    ...(miembros.length === 1 ? { estado: 'una sola fuente' as const } : {}),
    se_sabe: [],
    difieren: [],
    sin_confirmar: [],
    para_pensar: [],
    como_lo_cuenta: miembros.map(({ fuente, url, titulo, extracto }) => ({ fuente, url, titulo, ...(extracto ? { extracto } : {}) })),
  };
}

/** Las mismas fuentes con las mismas URL: el análisis anterior sigue valiendo. */
export function mismaComposicion(previo: Contraste | undefined, miembros: Miembro[]) {
  if (!previo) return false;
  const antes = previo.como_lo_cuenta.map(({ url }) => url).sort().join(' ');
  return antes === miembros.map(({ url }) => url).sort().join(' ');
}

/** Necesita análisis de Gemini: varias fuentes y sin un análisis válido para esta composición. */
export function pideAnalisis(previo: Contraste | undefined, miembros: Miembro[]) {
  return miembros.length >= 2 && !(previo?.estado && mismaComposicion(previo, miembros));
}

/** La imagen del grupo es la de la fuente con más detalle (el extracto más largo que trae imagen). */
export function imagenDelGrupo(miembros: Miembro[]) {
  const conImagen = miembros.filter((miembro) => miembro.imagen);
  conImagen.sort((a, b) => Array.from(b.extracto ?? '').length - Array.from(a.extracto ?? '').length);
  return conImagen[0]?.imagen;
}
