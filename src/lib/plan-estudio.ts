import { diaLocal } from './inicio';
import { caminos } from './ruta';
import type { Paso } from '../datos/plan-estudio';

/** Lección del plan con lo que se lee de su contenido real. */
export type LeccionPlan = {
  id: string;
  titulo: string;
  url: string;
  /** Clave corta que se muestra: FP26, Fundamentos… */
  materia: string;
  urlTemario: string;
  urlPractica: string;
  /** `null` si la lección no es del plan y no se conoce su duración. */
  minutos: number | null;
  fase: string | null;
  para: string;
};

export type RegistroLectura = { leccion: string; porcentaje: number; ultima_visita?: string; terminada?: string };
export type EstadoLectura = 'leida' | 'en-curso' | 'pendiente';
export type LeccionDelDia = { leccion: LeccionPlan; estado: EstadoLectura; porcentaje: number };
export type TipoDia = 'estudio' | 'repaso' | 'libre' | 'pasado';
export type DiaPlan = { fecha: string; tipo: TipoDia; lecciones: LeccionDelDia[]; practica: LeccionPlan | null };

const milisegundosDia = 24 * 60 * 60 * 1000;
const mediodia = (fecha: string) => new Date(`${fecha}T12:00:00Z`);

/** Suma días a una fecha AAAA-MM-DD sin depender de la zona horaria. */
export function sumarDias(fecha: string, dias: number) {
  return new Date(mediodia(fecha).getTime() + dias * milisegundosDia).toISOString().slice(0, 10);
}

/** Día de la semana: 1 es lunes y 7 es domingo. */
export function diaSemana(fecha: string) {
  return mediodia(fecha).getUTCDay() || 7;
}

export function lunesDe(fecha: string) {
  return sumarDias(fecha, 1 - diaSemana(fecha));
}

export function semanaDe(fecha: string) {
  const lunes = lunesDe(fecha);
  return Array.from({ length: 7 }, (_, indice) => sumarDias(lunes, indice));
}

/** Semanas completas (de lunes a domingo) que tocan un mes AAAA-MM. */
export function semanasDelMes(mes: string) {
  const semanas: string[][] = [];
  for (let lunes = lunesDe(`${mes}-01`); lunes.slice(0, 7) <= mes; lunes = sumarDias(lunes, 7)) semanas.push(semanaDe(lunes));
  return semanas;
}

export function sumarMeses(mes: string, meses: number) {
  const [anio, numero] = mes.split('-').map(Number);
  return new Date(Date.UTC(anio, numero - 1 + meses, 1)).toISOString().slice(0, 7);
}

/** Clave visible, temario y práctica de una lección a partir de su id (`materias/fp26/01-…` o `ruta/fundamentos/01-…`). */
export function lugarDeLeccion(id: string) {
  const [coleccion, clave] = id.split('/');
  const camino = coleccion === 'ruta' ? caminos.find((actual) => actual.clave === clave) : undefined;
  return {
    url: `/${id}/`,
    materia: camino?.titulo ?? clave.toUpperCase(),
    // Los caminos no tienen página propia: su temario es una sección de /ruta/.
    urlTemario: coleccion === 'ruta' ? `/ruta/#${clave}` : `/materias/${clave}/`,
    urlPractica: `/practicar/${clave}/`,
  };
}

/** Completa cada paso con el título y la duración de su lección. Falla si la lección no existe. */
export function resolverPlan(
  pasos: readonly Paso[],
  contenido: ReadonlyMap<string, { titulo: string; minutos: number }>,
): LeccionPlan[] {
  return pasos.map(({ id, fase, para }) => {
    const leccion = contenido.get(id);
    if (!leccion) throw new Error(`El plan de estudio pide una lección que no existe: ${id}`);
    return { id, fase, para, ...leccion, ...lugarDeLeccion(id) };
  });
}

/** Llena los turnos del tronco con las materias en paralelo, en rueda, y deja al final las que sobren. */
export function ordenarPlan<T extends string>(
  tronco: readonly (Paso | 'turno-paralelo')[],
  turnos: readonly T[],
  paralelas: Record<T, readonly Omit<Paso, 'fase'>[]>,
): Paso[] {
  const enRueda: Paso[] = [];
  const largo = Math.max(0, ...turnos.map((clave) => paralelas[clave].length));
  for (let vuelta = 0; vuelta < largo; vuelta++) {
    for (const clave of turnos) {
      const paso = paralelas[clave][vuelta];
      if (paso) enRueda.push({ fase: 'universidad', ...paso });
    }
  }
  const plan = tronco.flatMap((paso) => (paso === 'turno-paralelo' ? enRueda.splice(0, 1) : [paso]));
  return [...plan, ...enRueda];
}

/**
 * El último día de estudio de la semana es de repaso. Con uno o dos días por semana
 * no se aparta ninguno: quitaría la mitad del tiempo o más.
 */
function diaDeRepaso(diasEstudio: readonly number[]) {
  return diasEstudio.length >= 3 ? Math.max(...diasEstudio) : null;
}

/** La última lección que se abrió, si quedó sin terminar. Las que se dejaron antes esperan su lugar en el plan. */
export function leccionEnCurso(registros: readonly RegistroLectura[]) {
  const [ultima] = registros.toSorted((a, b) => (b.ultima_visita ?? '').localeCompare(a.ultima_visita ?? ''));
  return ultima && ultima.porcentaje < 100 ? ultima : null;
}

type Entrada = {
  plan: readonly LeccionPlan[];
  registros: readonly RegistroLectura[];
  hoy: string;
  inicio: string;
  diasEstudio: readonly number[];
  minutosPorDia: number;
  /** Encuentra una lección que no es del plan, por si es la que está en curso. */
  buscarFuera?: (id: string) => LeccionPlan | undefined;
};

/**
 * Reparte lo pendiente desde hoy (o desde el inicio del plan) en los días de estudio.
 * No guarda nada: el atraso y el adelanto salen de comparar el plan con lo ya leído.
 */
export function repartirPlan({ plan, registros, hoy, inicio, diasEstudio, minutosPorDia, buscarFuera }: Entrada) {
  const dias = new Map<string, LeccionDelDia[]>();
  const agregar = (fecha: string, leccion: LeccionPlan, estado: EstadoLectura, porcentaje: number) => {
    dias.set(fecha, [...(dias.get(fecha) ?? []), { leccion, estado, porcentaje }]);
  };
  const porId = new Map(plan.map((leccion) => [leccion.id, leccion]));
  const registroPorId = new Map(registros.map((registro) => [registro.leccion, registro]));
  const avance = (id: string) => registroPorId.get(id)?.porcentaje ?? 0;

  let ocupadosHoy = 0;
  let leidas = 0;
  for (const leccion of plan) {
    if (avance(leccion.id) < 100) continue;
    leidas++;
    const { terminada, ultima_visita } = registroPorId.get(leccion.id)!;
    const cuando = terminada ?? ultima_visita;
    if (!cuando) continue;
    const fecha = diaLocal(new Date(cuando));
    agregar(fecha, leccion, 'leida', 100);
    if (fecha === hoy) ocupadosHoy += leccion.minutos ?? minutosPorDia;
  }

  const abierta = leccionEnCurso(registros);
  const enCurso = abierta ? porId.get(abierta.leccion) ?? buscarFuera?.(abierta.leccion) ?? null : null;
  if (enCurso) {
    agregar(hoy, enCurso, 'en-curso', abierta!.porcentaje);
    ocupadosHoy += enCurso.minutos ?? minutosPorDia;
  }

  const pendientes = plan.filter(({ id }) => avance(id) < 100 && id !== enCurso?.id);
  const siguiente = pendientes[0] ?? null;
  const repaso = diaDeRepaso(diasEstudio);
  const desde = hoy > inicio ? hoy : inicio;
  let ultimo = desde;
  let porRepartir = diasEstudio.length ? pendientes : [];
  for (let fecha = desde; porRepartir.length; fecha = sumarDias(fecha, 1)) {
    const numero = diaSemana(fecha);
    if (!diasEstudio.includes(numero) || numero === repaso) continue;
    let ocupados = fecha === hoy ? ocupadosHoy : 0;
    let cuantas = 0;
    for (const leccion of porRepartir) {
      const minutos = leccion.minutos ?? minutosPorDia;
      if (ocupados > 0 && ocupados + minutos > minutosPorDia) break;
      const porcentaje = avance(leccion.id);
      agregar(fecha, leccion, registroPorId.has(leccion.id) ? 'en-curso' : 'pendiente', porcentaje);
      ocupados += minutos;
      cuantas++;
      ultimo = fecha;
    }
    porRepartir = porRepartir.slice(cuantas);
  }

  const terminado = pendientes.length === 0 && !(enCurso && porId.has(enCurso.id));
  const cierre = sumarDias(lunesDe(ultimo), 6);

  /** Materia con más lecciones en la semana hasta ese día; si empatan, la más reciente. */
  function materiaPorPracticar(fecha: string) {
    const cuenta = new Map<string, { leccion: LeccionPlan; veces: number }>();
    for (const dia of semanaDe(fecha)) {
      if (dia > fecha) break;
      for (const { leccion } of dias.get(dia) ?? []) {
        const veces = (cuenta.get(leccion.materia)?.veces ?? 0) + 1;
        cuenta.delete(leccion.materia);
        cuenta.set(leccion.materia, { leccion, veces });
      }
    }
    let mejor: { leccion: LeccionPlan; veces: number } | null = null;
    for (const actual of cuenta.values()) if (!mejor || actual.veces >= mejor.veces) mejor = actual;
    return mejor?.leccion ?? null;
  }

  function dia(fecha: string): DiaPlan {
    const lecciones = dias.get(fecha) ?? [];
    const numero = diaSemana(fecha);
    let tipo: TipoDia = 'libre';
    if (fecha < hoy) tipo = 'pasado';
    else if (!terminado && fecha >= inicio && fecha <= cierre && diasEstudio.includes(numero)) {
      if (numero === repaso) tipo = 'repaso';
      else if (lecciones.length || fecha <= ultimo) tipo = 'estudio';
    }
    return { fecha, tipo, lecciones, practica: tipo === 'repaso' ? materiaPorPracticar(fecha) : null };
  }

  const conLecciones = [...dias.keys()].sort();
  return {
    dia,
    hoy,
    inicio,
    enCurso,
    siguiente,
    terminado,
    leidas,
    total: plan.length,
    /** Último día con una lección pendiente, o `null` si ya no queda ninguna. */
    termina: pendientes.length ? ultimo : null,
    primerDia: [conLecciones[0] ?? desde, desde, hoy].sort()[0],
    ultimoDia: [conLecciones.at(-1) ?? desde, ultimo, hoy].sort().at(-1)!,
    /** Primer y último día de cada fase, y cuántas de sus lecciones ya se leyeron. */
    fase(clave: string) {
      const lecciones = plan.filter(({ fase }) => fase === clave);
      const ids = new Set(lecciones.map(({ id }) => id));
      const fechas = conLecciones.filter((fecha) => dias.get(fecha)!.some(({ leccion }) => ids.has(leccion.id)));
      return {
        total: lecciones.length,
        leidas: lecciones.filter(({ id }) => avance(id) >= 100).length,
        desde: fechas[0] ?? null,
        hasta: fechas.at(-1) ?? null,
      };
    },
  };
}

export type Reparto = ReturnType<typeof repartirPlan>;

export type Propuesta =
  | { tipo: 'continuar' | 'empezar' | 'antes' | 'listo' | 'libre'; leccion: LeccionPlan }
  | { tipo: 'repaso'; practica: LeccionPlan | null }
  | { tipo: 'terminado' };

/** Lo que toca hoy. La usan el calendario y «Hoy te toca», así nunca se contradicen. */
export function propuestaDeHoy(reparto: Reparto): Propuesta {
  const { enCurso, siguiente, hoy, inicio } = reparto;
  if (enCurso) return { tipo: 'continuar', leccion: enCurso };
  if (!siguiente) return { tipo: 'terminado' };
  if (hoy < inicio) return { tipo: 'antes', leccion: siguiente };
  const { tipo, lecciones, practica } = reparto.dia(hoy);
  if (tipo === 'repaso') return { tipo: 'repaso', practica };
  if (tipo === 'libre') return { tipo: 'libre', leccion: siguiente };
  const pendiente = lecciones.find(({ estado }) => estado !== 'leida');
  return pendiente ? { tipo: 'empezar', leccion: pendiente.leccion } : { tipo: 'listo', leccion: siguiente };
}
