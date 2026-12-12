import { contrasteBase, imagenDelGrupo, mismaComposicion, miembrosDe, pideAnalisis } from '../../src/lib/contraste.ts';
import type { Miembro } from '../../src/lib/contraste.ts';
import { recortar } from '../../src/lib/noticias.ts';
import type { Entrada, Noticia } from '../../src/lib/noticias.ts';
import { contrastar } from './resumen.ts';

/** Título, extracto e imagen de cada URL que el recolector conoce en esta corrida. */
export function conocidosDe(entradas: Entrada[], actuales: Noticia[]) {
  const conocidos = new Map<string, Miembro>();
  for (const nota of actuales) {
    for (const miembro of nota.contraste?.como_lo_cuenta ?? []) conocidos.set(miembro.url, { ...miembro });
    const principal = conocidos.get(nota.url) ?? { fuente: nota.fuente, url: nota.url, titulo: nota.titulo, extracto: nota.resumen };
    conocidos.set(nota.url, { ...principal, ...(nota.imagen ? { imagen: nota.imagen } : {}) });
  }
  for (const entrada of entradas) {
    conocidos.set(entrada.url, {
      fuente: entrada.fuente,
      url: entrada.url,
      titulo: entrada.titulo,
      ...(entrada.descripcion ? { extracto: recortar(entrada.descripcion, 280) } : {}),
      ...(entrada.imagen ? { imagen: entrada.imagen } : {}),
    });
  }
  return conocidos;
}

/**
 * Agrega a cada grupo su contraste (G-44). Pide a Gemini solo los grupos con varias fuentes
 * que no tengan ya un análisis para esas mismas fuentes; sin llave, o si el análisis no pasa
 * las reglas de neutralidad, el grupo queda solo con "cómo lo cuenta cada fuente".
 */
export async function armarContrastes(
  noticias: Noticia[],
  conocidos: Map<string, Miembro>,
  llave?: string,
  solicitar: typeof fetch = fetch,
  avisar: (aviso: string) => void = console.warn,
): Promise<Noticia[]> {
  const grupos = noticias.map((nota) => ({ nota, miembros: miembrosDe(nota, conocidos) }));
  const pendientes = grupos.filter(({ nota, miembros }) => pideAnalisis(nota.contraste, miembros));
  const analisis = await contrastar(pendientes.map(({ miembros }) => ({
    fuentes: miembros.map(({ fuente, titulo, extracto }) => ({ fuente, titulo, ...(extracto ? { extracto } : {}) })),
  })), llave, solicitar, avisar);
  const nuevos = new Map(pendientes.flatMap(({ nota }, indice) => {
    const resultado = analisis.get(indice);
    return resultado ? [[nota.url, resultado] as const] : [];
  }));

  return grupos.map(({ nota, miembros }) => {
    if (!miembros.length) return nota;
    const base = contrasteBase(miembros);
    const previo = nota.contraste;
    const nuevo = nuevos.get(nota.url);
    const contraste = nuevo ? { ...nuevo, como_lo_cuenta: base.como_lo_cuenta }
      : miembros.length > 1 && previo?.estado && mismaComposicion(previo, miembros) ? { ...previo, como_lo_cuenta: base.como_lo_cuenta }
        : base;
    const imagen = imagenDelGrupo(miembros) ?? nota.imagen;
    return { ...nota, contraste, ...(imagen ? { imagen } : {}) };
  });
}
