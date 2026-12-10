import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Nota } from './notas';

const almacen = new Map<string, Nota>();

vi.mock('idb', () => ({
  openDB: vi.fn(async () => ({
    put: async (_store: string, valor: Nota) => {
      almacen.set(valor.id, valor);
    },
    getAll: async () => [...almacen.values()],
    getAllFromIndex: async (_store: string, _index: string, clave: string) =>
      [...almacen.values()].filter((n) => n.leccion === clave),
    close: () => {},
  })),
}));

import { guardarNota, leerNotas, notasMarkdown } from './notas';

describe('notas (IndexedDB y exportación a Markdown)', () => {
  beforeEach(() => {
    almacen.clear();
  });

  it('guarda, filtra por lección y devuelve notas ordenadas de la más reciente a la más antigua', async () => {
    expect(await leerNotas()).toEqual([]);

    const vieja: Nota = {
      id: 'n1',
      leccion: 'materias/fp27/01',
      titulo: 'Compuertas',
      materia: 'FP27',
      ancla: { parrafo: 'p1', inicio: 0, cita: 'AND devuelve 1', anterior: '', posterior: '' },
      nota: 'Recordar tabla',
      color: 'acento',
      fecha: '2026-11-01T10:00:00.000Z',
    };
    const nueva: Nota = {
      ...vieja,
      id: 'n2',
      leccion: 'materias/fp26/01',
      titulo: 'HTTP',
      materia: 'FP26',
      fecha: '2026-12-01T10:00:00.000Z',
    };

    await guardarNota(vieja);
    await guardarNota(nueva);

    const todas = await leerNotas();
    expect(todas.map((n) => n.id)).toEqual(['n2', 'n1']);
    expect((await leerNotas('materias/fp27/01')).map((n) => n.id)).toEqual(['n1']);
  });

  it('exporta a Markdown escapando caracteres especiales y tolerando lista vacía o nota vacía', () => {
    expect(notasMarkdown([])).toBe('# Apuntes\n');

    const md = notasMarkdown([
      {
        id: 'n3',
        leccion: 'materias/fp26/02',
        titulo: 'HTML <script> & *negrita*',
        materia: 'FP26',
        ancla: { parrafo: 'p1', inicio: 0, cita: 'Línea 1\nLínea [2]', anterior: '', posterior: '' },
        nota: '',
        color: 'acento',
        fecha: '2026-12-09T12:00:00.000Z',
      },
    ]);
    expect(md).toContain('\\<script\\>');
    expect(md).toContain('\\*negrita\\*');
    expect(md).toContain('> Línea \\[2\\]');
    expect(md).toContain('2026-12-09');
  });
});
