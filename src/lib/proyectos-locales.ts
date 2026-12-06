import { openDB } from 'idb';
import type { DBSchema } from 'idb';
import type { EstadoProyecto } from './proyectos';

interface BaseProyectos extends DBSchema {
  proyectos: {
    key: string;
    value: EstadoProyecto;
  };
}

export function abrirBaseProyectos() {
  return openDB<BaseProyectos>('plataforma-para-mi-proyectos', 1, {
    upgrade(base) {
      if (!base.objectStoreNames.contains('proyectos')) {
        base.createObjectStore('proyectos', { keyPath: 'proyecto' });
      }
    },
  });
}

export async function leerEstadoProyecto(slug: string): Promise<EstadoProyecto | undefined> {
  const base = await abrirBaseProyectos();
  try {
    return await base.get('proyectos', slug);
  } finally {
    base.close();
  }
}

export async function guardarEstadoProyecto(slug: string, pasos: string[]): Promise<EstadoProyecto> {
  const registro: EstadoProyecto = {
    proyecto: slug,
    pasos,
    actualizado: new Date().toISOString(),
  };
  const base = await abrirBaseProyectos();
  try {
    await base.put('proyectos', registro);
  } finally {
    base.close();
  }
  return registro;
}
