import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ResultadoExamen } from './examenes';

const examenes = new Map<string, ResultadoExamen>();

vi.mock('idb', () => ({
  openDB: vi.fn(async () => ({
    put: async (_store: string, valor: ResultadoExamen) => {
      examenes.set(valor.id, valor);
    },
    getAll: async () => [...examenes.values()],
    getAllFromIndex: async (_store: string, _index: string, materia: string) =>
      [...examenes.values()].filter((e) => e.materia === materia),
    close: () => {},
  })),
}));

import { guardarResultadoExamen, leerResultadosExamenes } from './examenes-locales';

describe('examenes-locales (persistencia en IndexedDB)', () => {
  beforeEach(() => {
    examenes.clear();
  });

  it('devuelve lista vacía si no hay intentos y ordena del más reciente al más antiguo', async () => {
    expect(await leerResultadosExamenes()).toEqual([]);

    const primero: ResultadoExamen = {
      id: 'ex-1',
      materia: 'fp27',
      fecha: '2026-12-01T10:00:00.000Z',
      aciertos: 3,
      total: 5,
      duracionSegundos: 90,
      conTiempo: false,
      porUnidad: [],
    };
    const segundo: ResultadoExamen = {
      ...primero,
      id: 'ex-2',
      materia: 'fp26',
      fecha: '2026-12-09T10:00:00.000Z',
      aciertos: 5,
    };

    await guardarResultadoExamen(primero);
    await guardarResultadoExamen(segundo);

    expect((await leerResultadosExamenes()).map((r) => r.id)).toEqual(['ex-2', 'ex-1']);
    expect((await leerResultadosExamenes('fp27')).map((r) => r.id)).toEqual(['ex-1']);
    expect(await leerResultadosExamenes('inexistente')).toEqual([]);
  });
});
