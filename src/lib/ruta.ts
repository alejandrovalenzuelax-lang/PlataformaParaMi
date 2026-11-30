export const caminos = [
  { clave: 'fundamentos', titulo: 'Fundamentos', descripcion: 'Terminal, Git, matemáticas discretas, Python, redes, C y algoritmos.' },
  { clave: 'fullstack', titulo: 'Fullstack', descripcion: 'Web, bases de datos, APIs, autenticación y despliegue.' },
  { clave: 'ml', titulo: 'Machine Learning', descripcion: 'Datos con Python, matemáticas, modelos clásicos y redes neuronales.' },
  { clave: 'seguridad', titulo: 'Ciberseguridad', descripcion: 'Ética, OWASP Top 10, criptografía, redes y CTFs.' },
] as const;

export type Camino = (typeof caminos)[number]['clave'];

type LeccionRuta = { id: string; data: { ruta: string; orden: number } };

/** Lecciones de un camino en su orden; a igual orden, por id para que el resultado sea estable. */
export function leccionesDeCamino<T extends LeccionRuta>(lecciones: T[], camino: Camino): T[] {
  return lecciones
    .filter(({ data }) => data.ruta === camino)
    .sort((a, b) => a.data.orden - b.data.orden || a.id.localeCompare(b.id, 'es-MX'));
}

export type Etapa = { numero: number; cuando: string; meta: string };
export type LeccionPlaneada = { orden: number; titulo: string; etapa: number; objetivo: string };

function celdas(linea: string) {
  return linea.trim().replace(/^\||\|$/g, '').split('|').map((celda) => celda.trim());
}

/** Filas de la primera tabla que aparece después del encabezado indicado, sin la fila de títulos. */
function tablaDespuesDe(markdown: string, encabezado: RegExp) {
  const lineas = markdown.split(/\r?\n/);
  const inicio = lineas.findIndex((linea) => encabezado.test(linea));
  if (inicio < 0) return [];
  const filas: string[][] = [];
  let enTabla = false;
  for (const linea of lineas.slice(inicio + 1)) {
    if (/^## /.test(linea)) break;
    if (linea.trim().startsWith('|')) {
      enTabla = true;
      if (!/^\|[\s|:-]+\|$/.test(linea.trim())) filas.push(celdas(linea));
    } else if (enTabla) break;
  }
  return filas.slice(1);
}

/** Lee las etapas de `docs/RUTA.md`. */
export function leerEtapas(markdown: string): Etapa[] {
  return tablaDespuesDe(markdown, /^## Etapas\s*$/).map(([numero, cuando, meta]) => ({ numero: Number(numero), cuando, meta }));
}

/** Lee el plan de lecciones de un camino de `docs/RUTA.md` (su sección "## N. <Título>"). */
export function leerPlan(markdown: string, camino: Camino): LeccionPlaneada[] {
  const { titulo } = caminos.find(({ clave }) => clave === camino)!;
  return tablaDespuesDe(markdown, new RegExp(`^## \\d+\\. ${titulo}\\s*$`))
    .map(([orden, leccion, etapa, objetivo]) => ({ orden: Number(orden), titulo: leccion, etapa: Number(etapa), objetivo }))
    .filter(({ orden, etapa }) => Number.isInteger(orden) && Number.isInteger(etapa));
}
