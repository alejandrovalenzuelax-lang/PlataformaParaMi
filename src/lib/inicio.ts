const calendario = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Mexico_City', dateStyle: 'short' });
const dia = 24 * 60 * 60 * 1000;

/** Fecha local de México (AAAA-MM-DD) en la que cae un instante. */
export function diaLocal(instante: Date) {
  return calendario.format(instante);
}

function diaAnterior(fecha: string) {
  return new Date(Date.parse(`${fecha}T12:00:00Z`) - dia).toISOString().slice(0, 10);
}

/**
 * Días seguidos con estudio que terminan hoy o ayer: la racha no se rompe
 * hasta que termina un día completo sin estudiar.
 */
export function calcularRacha(dias: string[], hoy: string) {
  const estudiados = new Set(dias);
  let actual = estudiados.has(hoy) ? hoy : diaAnterior(hoy);
  let racha = 0;
  while (estudiados.has(actual)) {
    racha++;
    actual = diaAnterior(actual);
  }
  return racha;
}

export type LeccionCatalogo = { id: string; titulo: string; url: string; grupo: string };
export type RegistroProgreso = { leccion: string; porcentaje: number; ultima_visita?: string };

/**
 * La lección que conviene abrir: la última que se dejó a medias; si no hay,
 * la primera del catálogo que aún no se abre. `null` si ya se terminaron todas.
 */
export function siguienteLeccion(catalogo: LeccionCatalogo[], registros: RegistroProgreso[]) {
  const porId = new Map(catalogo.map((leccion) => [leccion.id, leccion]));
  const aMedias = registros
    .filter(({ leccion, porcentaje }) => porcentaje < 100 && porId.has(leccion))
    .sort((a, b) => (b.ultima_visita ?? '').localeCompare(a.ultima_visita ?? ''));
  if (aMedias.length) return { leccion: porId.get(aMedias[0].leccion)!, continuar: true };

  const vistas = new Set(registros.map(({ leccion }) => leccion));
  const nueva = catalogo.find(({ id }) => !vistas.has(id));
  return nueva ? { leccion: nueva, continuar: false } : null;
}

/** Avance promedio de cada grupo (materia o camino), en el orden del catálogo. */
export function avancePorGrupo(catalogo: LeccionCatalogo[], avance: Map<string, number>) {
  const grupos = new Map<string, { total: number; lecciones: number }>();
  for (const { id, grupo } of catalogo) {
    const actual = grupos.get(grupo) ?? { total: 0, lecciones: 0 };
    actual.total += avance.get(id) ?? 0;
    actual.lecciones++;
    grupos.set(grupo, actual);
  }
  return [...grupos].map(([grupo, { total, lecciones }]) => ({
    grupo,
    lecciones,
    porcentaje: Math.round(total / lecciones),
  }));
}
