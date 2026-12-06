import { describe, expect, it } from 'vitest';
import { obtenerPartePorId, PARTES_COMPUTADORA, posicionActualParte } from './logica';

describe('catálogo del modelo 3D de computadora', () => {
  it('contiene las 6 partes principales con metadatos completos', () => {
    expect(PARTES_COMPUTADORA).toHaveLength(6);
    for (const parte of PARTES_COMPUTADORA) {
      expect(parte.nombre.length).toBeGreaterThan(2);
      expect(parte.descripcion.length).toBeGreaterThan(20);
      expect(parte.dimensiones).toHaveLength(3);
      expect(parte.tokenColor.startsWith('--color-')).toBe(true);
    }
  });

  it('devuelve posiciones distintas en vista normal vs vista explotada', () => {
    const cpu = obtenerPartePorId('cpu');
    expect(cpu.id).toBe('cpu');
    expect(posicionActualParte(cpu, false)).toEqual(cpu.posicionNormal);
    expect(posicionActualParte(cpu, true)).toEqual(cpu.posicionExplotada);
    expect(posicionActualParte(cpu, true)).not.toEqual(posicionActualParte(cpu, false));
  });
});
