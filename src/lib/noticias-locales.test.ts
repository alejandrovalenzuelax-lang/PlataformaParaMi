import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Noticia } from './noticias';

const guardadas = new Map<string, Noticia>();
const apuntes = new Map<string, unknown>();

vi.mock('idb', () => ({
  openDB: vi.fn(async (nombre: string) => {
    if (nombre === 'plataforma-para-mi-noticias') {
      return {
        getAll: async () => [...guardadas.values()],
        transaction: () => ({
          store: {
            getKey: async (clave: string) => (guardadas.has(clave) ? clave : undefined),
            add: async (item: Noticia) => {
              guardadas.set(item.url, item);
            },
            delete: async (clave: string) => {
              guardadas.delete(clave);
            },
          },
          done: Promise.resolve(),
        }),
        close: () => {},
      };
    }
    return {
      transaction: () => ({
        store: {
          getKey: async (clave: string) => (apuntes.has(clave) ? clave : undefined),
          add: async (item: { id: string }) => {
            apuntes.set(item.id, item);
          },
        },
        done: Promise.resolve(),
      }),
      close: () => {},
    };
  }),
}));

import { cambiarGuardado, convertirEnApunte, leerGuardadas } from './noticias-locales';

const notaEjemplo: Noticia = {
  titulo: 'Lanzamiento de prueba',
  fuente: 'Sitio de ejemplo',
  fecha: '2026-12-09T12:00:00.000Z',
  categoria: 'tecnologia',
  resumen: 'Resumen breve de la noticia.',
  url: 'https://ejemplo.org/noticia-1',
  tambien_en: [],
  relevancia: 15,
};

describe('noticias-locales (guardado y conversión a apunte)', () => {
  beforeEach(() => {
    guardadas.clear();
    apuntes.clear();
  });

  it('alterna el guardado de una noticia en IndexedDB', async () => {
    expect(await leerGuardadas()).toEqual([]);
    expect(await cambiarGuardado(notaEjemplo)).toBe(true);
    expect(await leerGuardadas()).toHaveLength(1);
    expect(await cambiarGuardado(notaEjemplo)).toBe(false);
    expect(await leerGuardadas()).toEqual([]);
  });

  it('convierte una noticia en apunte una sola vez sin duplicarla', async () => {
    await convertirEnApunte(notaEjemplo);
    await convertirEnApunte(notaEjemplo);
    expect(apuntes.size).toBe(1);
    expect(apuntes.has(`noticia:${notaEjemplo.url}`)).toBe(true);
  });
});
