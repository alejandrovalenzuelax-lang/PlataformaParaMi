import { describe, expect, it } from 'vitest';
import { ESCENARIOS_HTTP, obtenerPasosHttp } from './logica';

describe('simulador de petición HTTP', () => {
  it('genera 6 pasos ordenados de ida y vuelta para cada escenario', () => {
    for (const esc of ESCENARIOS_HTTP) {
      const pasos = obtenerPasosHttp(esc);
      expect(pasos).toHaveLength(6);
      expect(pasos[0].direccion).toBe('ida');
      expect(pasos[3].direccion).toBe('servidor');
      expect(pasos[4].direccion).toBe('vuelta');
      expect(pasos[5].direccion).toBe('cliente');
    }
  });

  it('incluye cuerpo en POST y lo omite en GET', () => {
    const post = ESCENARIOS_HTTP.find((e) => e.metodo === 'POST');
    const get = ESCENARIOS_HTTP.find((e) => e.metodo === 'GET');
    expect(post?.cuerpoPeticion).not.toBeNull();
    expect(get?.cuerpoPeticion).toBeNull();
  });
});
