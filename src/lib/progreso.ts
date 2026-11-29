import { openDB } from 'idb';
import type { DBSchema } from 'idb';

interface BaseEstudio extends DBSchema {
  progreso: {
    key: string;
    value: { leccion: string; porcentaje: number };
  };
}

let conexion: ReturnType<typeof openDB<BaseEstudio>> | undefined;

function abrirBase() {
  conexion ??= openDB<BaseEstudio>('plataforma-para-mi', 1, {
    upgrade(base) {
      base.createObjectStore('progreso', { keyPath: 'leccion' });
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

export async function leerAvance() {
  const base = await abrirBase();
  const registros = await base.getAll('progreso');
  return new Map(registros.map(({ leccion, porcentaje }) => [leccion, porcentaje]));
}

export async function guardarAvance(leccion: string, porcentaje: number) {
  const base = await abrirBase();
  const transaccion = base.transaction('progreso', 'readwrite');
  const anterior = await transaccion.store.get(leccion);
  if (porcentaje > (anterior?.porcentaje ?? 0)) {
    await transaccion.store.put({ leccion, porcentaje });
  }
  await transaccion.done;
}
