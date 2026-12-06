import { openDB } from 'idb';
import type { DBSchema } from 'idb';
import type { ResultadoExamen } from './examenes';

interface BaseExamenes extends DBSchema {
  examenes: {
    key: string;
    value: ResultadoExamen;
    indexes: { materia: string };
  };
}

export function abrirBaseExamenes() {
  return openDB<BaseExamenes>('plataforma-para-mi-examenes', 1, {
    upgrade(base) {
      if (!base.objectStoreNames.contains('examenes')) {
        base.createObjectStore('examenes', { keyPath: 'id' }).createIndex('materia', 'materia');
      }
    },
  });
}

export async function guardarResultadoExamen(resultado: ResultadoExamen): Promise<void> {
  const base = await abrirBaseExamenes();
  try {
    await base.put('examenes', resultado);
  } finally {
    base.close();
  }
}

export async function leerResultadosExamenes(materia?: string): Promise<ResultadoExamen[]> {
  const base = await abrirBaseExamenes();
  try {
    const todos = materia
      ? await base.getAllFromIndex('examenes', 'materia', materia)
      : await base.getAll('examenes');
    return todos.sort((a, b) => b.fecha.localeCompare(a.fecha));
  } finally {
    base.close();
  }
}
