import { z } from 'astro/zod';
import { noticia } from './esquemas';

const texto = z.string();
const clave = texto.min(1);
const fechaIso = z.iso.datetime({ offset: true });
const fecha = fechaIso.transform((valor) => new Date(valor));
const contador = z.number().int().nonnegative();

const estado = z.looseObject({
  cardId: clave, dueAt: fecha, lastReviewAt: fecha.nullable(),
  stability: z.number(), stabilityFast: z.number(), difficulty: z.number(),
  state: z.number().int().min(0).max(3), scheduleStatus: z.enum(['new', 'learning', 'review']),
  reps: contador, lapses: contador, scheduledDays: z.number(), learningStep: contador,
});

const registros = {
  progreso: z.looseObject({
    leccion: clave, porcentaje: z.number().min(0).max(100), vista: z.boolean().optional(),
    ultima_visita: fechaIso.optional(), terminada: fechaIso.optional(),
  }),
  respuestas: z.looseObject({ id: clave, leccion: clave, pregunta: clave, aciertos: contador, intentos: contador }),
  tarjetas: z.looseObject({
    id: clave, leccion: clave, frente: texto, reverso: texto, estado,
    ultimoRepaso: z.looseObject({ dueAt: fecha, lastReviewAt: fecha.nullable(), reviewTime: fecha }).optional(),
  }),
  dias: z.object({ fecha: z.iso.date() }),
  notas: z.looseObject({
    id: clave, leccion: clave, titulo: texto, materia: texto, nota: texto, color: texto, fecha: fechaIso,
    ancla: z.looseObject({ parrafo: texto, inicio: contador, cita: texto, anterior: texto, posterior: texto }),
  }),
  guardadas: noticia,
  proyectos: z.looseObject({
    proyecto: clave,
    pasos: z.array(clave),
    actualizado: fechaIso,
  }),
  examenes: z.looseObject({
    id: clave,
    materia: clave,
    fecha: fechaIso,
    aciertos: contador,
    total: contador,
    duracionSegundos: contador,
    conTiempo: z.boolean(),
    porUnidad: z.array(z.looseObject({
      leccion: clave,
      unidad: texto,
      ordenUnidad: z.number().int(),
      aciertos: contador,
      total: contador,
      porcentaje: z.number().min(0).max(100),
    })),
  }),
};

export const bases = {
  'plataforma-para-mi': ['progreso', 'respuestas', 'tarjetas', 'dias'],
  'plataforma-para-mi-notas': ['notas'],
  'plataforma-para-mi-noticias': ['guardadas'],
  'plataforma-para-mi-proyectos': ['proyectos'],
  'plataforma-para-mi-examenes': ['examenes'],
} as const satisfies Record<string, readonly (keyof typeof registros)[]>;

export type NombreBase = keyof typeof bases;
export type Datos = { [B in NombreBase]?: { [A in (typeof bases)[B][number]]?: unknown[] } };
export type Respaldo = { formato: 'plataforma-para-mi'; version: 1; exportado: string; preferencias?: unknown; datos: Datos };
// Los respaldos anteriores no traen `diasEstudio`; el resto se corrige en `normalizarPreferencias`.
const preferencias = z.looseObject({
  diasEstudio: z.array(z.number().int().min(1).max(7)).min(1).max(7).optional(),
});
const encabezado = z.object({
  formato: z.literal('plataforma-para-mi'), version: z.literal(1),
  exportado: fechaIso, preferencias: z.unknown().optional(), datos: z.record(z.string(), z.unknown()),
});

export function armarRespaldo(datos: Datos, preferencias: unknown, ahora: Date): Respaldo {
  return { formato: 'plataforma-para-mi', version: 1, exportado: ahora.toISOString(), preferencias, datos };
}

export function leerRespaldo(texto: string): Respaldo {
  let valor: unknown;
  try {
    valor = JSON.parse(texto);
  } catch {
    throw new Error('El archivo no es un JSON válido.');
  }
  const resultado = encabezado.safeParse(valor);
  if (!resultado.success) throw new Error('El archivo no es un respaldo de PlataformaParaMi.');

  if (resultado.data.preferencias && !preferencias.safeParse(resultado.data.preferencias).success) {
    throw new Error('Las preferencias del respaldo no tienen un formato válido.');
  }

  const datos: Datos = {};
  for (const [base, almacenes] of Object.entries(resultado.data.datos)) {
    if (!Object.hasOwn(bases, base)) throw new Error(`El respaldo trae una base desconocida: ${base}.`);
    if (!almacenes || typeof almacenes !== 'object' || Array.isArray(almacenes)) {
      throw new Error(`La base ${base} no tiene un formato válido.`);
    }
    const permitidos: readonly string[] = bases[base as NombreBase];
    const limpios: Record<string, unknown[]> = {};
    for (const [almacen, entradas] of Object.entries(almacenes)) {
      if (!permitidos.includes(almacen)) throw new Error(`El respaldo trae un almacén desconocido: ${almacen}.`);
      const validos = z.array(registros[almacen as keyof typeof registros]).safeParse(entradas);
      if (!validos.success) throw new Error(`El almacén ${almacen} no tiene un formato válido.`);
      limpios[almacen] = validos.data;
    }
    (datos as Record<string, unknown>)[base] = limpios;
  }
  return { ...resultado.data, datos };
}
