import { calcularRacha } from './inicio';

export type LeccionPanel = {
  id: string;
  titulo: string;
  url: string;
  grupo: string;
  tipo: 'materia' | 'camino';
};

export type RegistroProgreso = {
  leccion: string;
  porcentaje: number;
  vista?: boolean;
  ultima_visita?: string;
};

export type RegistroRespuesta = {
  id: string;
  leccion: string;
  pregunta: string;
  aciertos: number;
  intentos: number;
};

export type RegistroTarjeta = {
  id: string;
  leccion: string;
  estado: {
    stability: number;
    reps: number;
    lapses: number;
  };
};

export type NivelDominio = 'Sin iniciar' | 'En inicio' | 'En progreso' | 'Dominada';

export type DominioLeccion = {
  leccion: LeccionPanel;
  lectura: number;
  aciertosPct: number;
  aciertos: number;
  intentos: number;
  memoriaPct: number;
  estabilidadPromedio: number;
  olvidos: number;
  dominio: number;
  nivel: NivelDominio;
};

export type ResumenGrupo = {
  grupo: string;
  tipo: 'materia' | 'camino';
  totalLecciones: number;
  iniciadas: number;
  dominadas: number;
  avancePromedio: number;
  dominioPromedio: number;
};

export type DiaCalendario = {
  fecha: string;
  estudiado: boolean;
};

export type CalendarioEstudio = {
  semanas: DiaCalendario[][];
  diasEstudiadosEnPeriodo: string[];
  rachaActual: number;
  rachaMaxima: number;
};

export type ElementoDificil = {
  dominio: DominioLeccion;
  fallos: number;
  motivo: string;
};

/** Meta de estabilidad FSRS (en días) que equivale a 100 % en el componente de memoria. */
export const META_ESTABILIDAD_DIAS = 21;

export function clasificarNivel(dominio: number, iniciada: boolean): NivelDominio {
  if (!iniciada && dominio === 0) return 'Sin iniciar';
  if (dominio >= 75) return 'Dominada';
  if (dominio >= 40) return 'En progreso';
  return 'En inicio';
}

/**
 * Calcula el dominio de una lección (0 a 100):
 * - 40 % avance de lectura (`porcentaje` en `progreso`)
 * - 30 % porcentaje de aciertos en preguntas (`respuestas`)
 * - 30 % estabilidad promedio FSRS de tarjetas repasadas respecto a 21 días (`tarjetas`)
 */
export function calcularDominioLeccion(
  leccion: LeccionPanel,
  progreso: RegistroProgreso | undefined,
  respuestas: readonly RegistroRespuesta[],
  tarjetas: readonly RegistroTarjeta[],
): DominioLeccion {
  const lectura = Math.max(0, Math.min(100, Math.round(progreso?.porcentaje ?? 0)));

  let aciertos = 0;
  let intentos = 0;
  for (const r of respuestas) {
    aciertos += r.aciertos;
    intentos += r.intentos;
  }
  const aciertosPct = intentos > 0 ? Math.round((aciertos / intentos) * 100) : 0;

  const repasadas = tarjetas.filter((t) => t.estado.reps > 0);
  const olvidos = tarjetas.reduce((acc, t) => acc + t.estado.lapses, 0);
  const estabilidadPromedio = repasadas.length > 0
    ? repasadas.reduce((acc, t) => acc + Math.max(0, t.estado.stability), 0) / repasadas.length
    : 0;
  const memoriaPct = repasadas.length > 0
    ? Math.min(100, Math.round((estabilidadPromedio / META_ESTABILIDAD_DIAS) * 100))
    : 0;

  const dominio = Math.round(0.4 * lectura + 0.3 * aciertosPct + 0.3 * memoriaPct);
  const iniciada = lectura > 0 || Boolean(progreso?.vista) || intentos > 0 || repasadas.length > 0;

  return {
    leccion,
    lectura,
    aciertosPct,
    aciertos,
    intentos,
    memoriaPct,
    estabilidadPromedio: Math.round(estabilidadPromedio * 10) / 10,
    olvidos,
    dominio,
    nivel: clasificarNivel(dominio, iniciada),
  };
}

export function calcularDominioCatalogo(
  catalogo: readonly LeccionPanel[],
  progresos: readonly RegistroProgreso[],
  respuestas: readonly RegistroRespuesta[],
  tarjetas: readonly RegistroTarjeta[],
): DominioLeccion[] {
  const progPorLeccion = new Map(progresos.map((p) => [p.leccion, p]));
  const respPorLeccion = new Map<string, RegistroRespuesta[]>();
  for (const r of respuestas) {
    const lista = respPorLeccion.get(r.leccion) ?? [];
    lista.push(r);
    respPorLeccion.set(r.leccion, lista);
  }
  const tarjPorLeccion = new Map<string, RegistroTarjeta[]>();
  for (const t of tarjetas) {
    const lista = tarjPorLeccion.get(t.leccion) ?? [];
    lista.push(t);
    tarjPorLeccion.set(t.leccion, lista);
  }

  return catalogo.map((leccion) =>
    calcularDominioLeccion(
      leccion,
      progPorLeccion.get(leccion.id),
      respPorLeccion.get(leccion.id) ?? [],
      tarjPorLeccion.get(leccion.id) ?? [],
    ),
  );
}

export function resumirPorGrupo(dominios: readonly DominioLeccion[]): ResumenGrupo[] {
  const mapa = new Map<string, { tipo: 'materia' | 'camino'; sumaAvance: number; sumaDominio: number; iniciadas: number; dominadas: number; total: number }>();

  for (const item of dominios) {
    const clave = `${item.leccion.tipo}:${item.leccion.grupo}`;
    const actual = mapa.get(clave) ?? {
      tipo: item.leccion.tipo,
      sumaAvance: 0,
      sumaDominio: 0,
      iniciadas: 0,
      dominadas: 0,
      total: 0,
    };
    actual.sumaAvance += item.lectura;
    actual.sumaDominio += item.dominio;
    actual.total++;
    if (item.nivel !== 'Sin iniciar') actual.iniciadas++;
    if (item.nivel === 'Dominada') actual.dominadas++;
    mapa.set(clave, actual);
  }

  return [...mapa.entries()].map(([clave, datos]) => ({
    grupo: clave.slice(clave.indexOf(':') + 1),
    tipo: datos.tipo,
    totalLecciones: datos.total,
    iniciadas: datos.iniciadas,
    dominadas: datos.dominadas,
    avancePromedio: Math.round(datos.sumaAvance / datos.total),
    dominioPromedio: Math.round(datos.sumaDominio / datos.total),
  }));
}

const MS_DIA = 24 * 60 * 60 * 1000;

function restarDias(fechaIso: string, dias: number): string {
  return new Date(Date.parse(`${fechaIso}T12:00:00Z`) - dias * MS_DIA).toISOString().slice(0, 10);
}

/** Construye una cuadrícula de 12 semanas (84 días) terminando en `hoy`, con racha actual y máxima. */
export function construirCalendario12Semanas(diasEstudiados: readonly string[], hoy: string): CalendarioEstudio {
  const conjunto = new Set(diasEstudiados);
  const dias84: DiaCalendario[] = [];
  const diasEstudiadosEnPeriodo: string[] = [];

  for (let offset = 83; offset >= 0; offset--) {
    const fecha = restarDias(hoy, offset);
    const estudiado = conjunto.has(fecha);
    dias84.push({ fecha, estudiado });
    if (estudiado) diasEstudiadosEnPeriodo.push(fecha);
  }

  const semanas: DiaCalendario[][] = [];
  for (let i = 0; i < 84; i += 7) {
    semanas.push(dias84.slice(i, i + 7));
  }

  // Racha máxima histórica en las fechas registradas.
  const ordenadas = [...conjunto].sort();
  let rachaMaxima = 0;
  let actual = 0;
  let previa = '';
  for (const fecha of ordenadas) {
    if (previa && restarDias(fecha, 1) === previa) {
      actual++;
    } else {
      actual = 1;
    }
    if (actual > rachaMaxima) rachaMaxima = actual;
    previa = fecha;
  }

  return {
    semanas,
    diasEstudiadosEnPeriodo,
    rachaActual: calcularRacha([...conjunto], hoy),
    rachaMaxima,
  };
}

/** Detecta las lecciones que más cuestan: con fallos en preguntas, olvidos en FSRS o bajo dominio tras iniciarlas. */
export function detectarMasDificil(dominios: readonly DominioLeccion[], limite = 6): ElementoDificil[] {
  const candidatas = dominios
    .map((d) => {
      const fallos = Math.max(0, d.intentos - d.aciertos);
      const tieneFriccion = fallos > 0 || d.olvidos > 0 || (d.nivel !== 'Sin iniciar' && d.dominio < 60);
      if (!tieneFriccion) return null;

      const partes: string[] = [];
      if (fallos > 0) partes.push(`${fallos} ${fallos === 1 ? 'fallo' : 'fallos'} en preguntas`);
      if (d.olvidos > 0) partes.push(`${d.olvidos} ${d.olvidos === 1 ? 'olvido' : 'olvidos'} en tarjetas`);
      partes.push(`dominio ${d.dominio} %`);

      const puntajeDificultad = fallos * 30 + d.olvidos * 25 + (100 - d.dominio);
      return { dominio: d, fallos, motivo: partes.join(' · '), puntajeDificultad };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => b.puntajeDificultad - a.puntajeDificultad || a.dominio.dominio - b.dominio.dominio)
    .slice(0, limite);

  return candidatas.map(({ dominio, fallos, motivo }) => ({ dominio, fallos, motivo }));
}
