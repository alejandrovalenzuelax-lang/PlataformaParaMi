import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { EstadoProyecto } from './proyectos';

const proyectos = new Map<string, EstadoProyecto>();

vi.mock('idb', () => ({
  openDB: vi.fn(async () => ({
    get: async (_store: string, clave: string) => proyectos.get(clave),
    put: async (_store: string, valor: EstadoProyecto) => {
      proyectos.set(valor.proyecto, valor);
    },
    close: () => {},
  })),
}));

import { guardarEstadoProyecto, leerEstadoProyecto } from './proyectos-locales';

describe('proyectos-locales (casillas de proyectos puente en IndexedDB)', () => {
  beforeEach(() => {
    proyectos.clear();
  });

  it('devuelve undefined para un proyecto sin progreso y guarda/actualiza pasos correctamente', async () => {
    expect(await leerEstadoProyecto('sitios-para-negocios')).toBeUndefined();

    const guardado = await guardarEstadoProyecto('sitios-para-negocios', ['paso-1', 'paso-2']);
    expect(guardado.proyecto).toBe('sitios-para-negocios');
    expect(guardado.pasos).toEqual(['paso-1', 'paso-2']);
    expect(Number.isNaN(Date.parse(guardado.actualizado))).toBe(false);

    const leido = await leerEstadoProyecto('sitios-para-negocios');
    expect(leido?.pasos).toEqual(['paso-1', 'paso-2']);

    await guardarEstadoProyecto('sitios-para-negocios', []);
    expect((await leerEstadoProyecto('sitios-para-negocios'))?.pasos).toEqual([]);
  });
});
