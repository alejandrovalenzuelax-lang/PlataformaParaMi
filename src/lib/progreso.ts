import { openDB } from 'idb';
import type { DBSchema } from 'idb';
import { diaLocal } from './inicio';
import type { Calificacion, ContenidoTarjeta, Tarjeta } from './repaso';

type Progreso = {
  leccion: string;
  porcentaje: number;
  vista?: boolean;
  ultima_visita?: string;
  /** Cuándo llegó al 100 %. No cambia si la lección se vuelve a abrir. */
  terminada?: string;
};

type Respuesta = {
  id: string;
  leccion: string;
  pregunta: string;
  aciertos: number;
  intentos: number;
};

interface BaseEstudio extends DBSchema {
  progreso: { key: string; value: Progreso };
  respuestas: { key: string; value: Respuesta };
  tarjetas: {
    key: string;
    value: Tarjeta;
    indexes: { vencimiento: Date };
  };
  /** Un registro por día de México en que hubo estudio; sirve para la racha. */
  dias: { key: string; value: { fecha: string } };
}

let conexion: ReturnType<typeof openDB<BaseEstudio>> | undefined;

export function abrirBase() {
  conexion ??= openDB<BaseEstudio>('plataforma-para-mi', 3, {
    upgrade(base, version) {
      if (version < 1) base.createObjectStore('progreso', { keyPath: 'leccion' });
      if (version < 2) {
        base.createObjectStore('respuestas', { keyPath: 'id' });
        base.createObjectStore('tarjetas', { keyPath: 'id' }).createIndex('vencimiento', 'estado.dueAt');
      }
      if (version < 3) base.createObjectStore('dias', { keyPath: 'fecha' });
    },
    blocking() {
      void conexion?.then((base) => base.close());
      conexion = undefined;
    },
  }).catch((error) => {
    conexion = undefined;
    throw error;
  });
  return conexion;
}

async function registrarDia(ahora = new Date()) {
  const base = await abrirBase();
  await base.put('dias', { fecha: diaLocal(ahora) });
}

export async function leerDiasEstudio() {
  const base = await abrirBase();
  return (await base.getAllKeys('dias')).map(String);
}

export async function leerRegistrosProgreso() {
  const base = await abrirBase();
  return base.getAll('progreso');
}

export async function leerRespuestas() {
  const base = await abrirBase();
  return base.getAll('respuestas');
}

export async function leerTodasLasTarjetas() {
  const base = await abrirBase();
  return base.getAll('tarjetas');
}

export async function leerAvance() {
  const base = await abrirBase();
  const registros = await base.getAll('progreso');
  return new Map(registros.map(({ leccion, porcentaje }) => [leccion, porcentaje]));
}

export function actualizarAvance(anterior: Progreso | undefined, leccion: string, porcentaje: number, ahora: Date): Progreso {
  const nuevo = Math.max(anterior?.porcentaje ?? 0, Math.max(0, Math.min(100, porcentaje)));
  // Los registros anteriores a `terminada` toman la última visita que tenían.
  const terminada = anterior?.terminada
    ?? (anterior?.porcentaje === 100 ? anterior.ultima_visita : undefined)
    ?? (nuevo === 100 ? ahora.toISOString() : undefined);
  return {
    leccion,
    porcentaje: nuevo,
    vista: true,
    ultima_visita: ahora.toISOString(),
    ...(terminada && { terminada }),
  };
}

export async function guardarAvance(leccion: string, porcentaje: number) {
  const base = await abrirBase();
  const transaccion = base.transaction('progreso', 'readwrite');
  const anterior = await transaccion.store.get(leccion);
  await transaccion.store.put(actualizarAvance(anterior, leccion, porcentaje, new Date()));
  await transaccion.done;
  await registrarDia();
}

export async function registrarRespuesta(leccion: string, pregunta: string, correcta: boolean) {
  const base = await abrirBase();
  const transaccion = base.transaction('respuestas', 'readwrite');
  const id = JSON.stringify([leccion, pregunta]);
  const respuesta = await transaccion.store.get(id);
  await transaccion.store.put({
    id, leccion, pregunta,
    aciertos: (respuesta?.aciertos ?? 0) + Number(correcta),
    intentos: (respuesta?.intentos ?? 0) + 1,
  });
  await transaccion.done;
  await registrarDia();
}

export async function registrarTarjetas(leccion: string, nuevas: ContenidoTarjeta[]) {
  if (!nuevas.length) return;
  const { claveTarjeta, prepararTarjeta } = await import('./repaso');
  const base = await abrirBase();
  const transaccion = base.transaction('tarjetas', 'readwrite');
  const ahora = new Date();
  for (const contenido of nuevas) {
    const id = claveTarjeta(leccion, contenido);
    const claveAnterior = claveTarjeta(leccion, { frente: contenido.frente, reverso: contenido.reverso });
    const actual = await transaccion.store.get(id);
    const anterior = actual ?? (id !== claveAnterior ? await transaccion.store.get(claveAnterior) : undefined);
    const tarjeta = prepararTarjeta(leccion, contenido, ahora, anterior);
    if (tarjeta !== anterior) await transaccion.store.put(tarjeta);
    if (anterior && anterior.id !== id) await transaccion.store.delete(anterior.id);
  }
  await transaccion.done;
}

export async function tarjetasPendientes(ahora = new Date()) {
  const base = await abrirBase();
  return base.getAllFromIndex('tarjetas', 'vencimiento', IDBKeyRange.upperBound(ahora));
}

export async function calificarTarjeta(tarjeta: Tarjeta, calificacion: Calificacion, ahora = new Date()) {
  const { programarTarjeta } = await import('./repaso');
  const base = await abrirBase();
  const transaccion = base.transaction('tarjetas', 'readwrite');
  const actual = await transaccion.store.get(tarjeta.id);
  if (actual && actual.estado.reps === tarjeta.estado.reps && actual.estado.dueAt <= ahora) {
    await transaccion.store.put(programarTarjeta(actual, calificacion, ahora));
  }
  await transaccion.done;
  await registrarDia(ahora);
}
