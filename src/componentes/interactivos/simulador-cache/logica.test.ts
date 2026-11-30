import { describe, expect, it } from 'vitest';
import { accederMemoria, calcularTasaAcierto, crearCache } from './logica';

describe('simulador de caché', () => {
  it('registra conflictos en mapeo directo al alternar direcciones 0 y 4', () => {
    let cache = crearCache(4, 'directo');
    for (const dir of [0, 4, 0, 4]) {
      cache = accederMemoria(cache, dir);
    }
    expect(cache.aciertos).toBe(0);
    expect(cache.fallos).toBe(4);
    expect(calcularTasaAcierto(cache)).toBe(0);
  });

  it('evita el conflicto de 0 y 4 en caché asociativa de 2 vías (LRU)', () => {
    let cache = crearCache(4, 'asociativo-2');
    for (const dir of [0, 4, 0, 4]) {
      cache = accederMemoria(cache, dir);
    }
    expect(cache.fallos).toBe(2);
    expect(cache.aciertos).toBe(2);
    expect(calcularTasaAcierto(cache)).toBe(50);
  });

  it('expulsa la línea menos usada recientemente (LRU) cuando un conjunto de 2 vías se llena', () => {
    let cache = crearCache(4, 'asociativo-2');
    // Conjunto 0 recibe dir 0 (via 0) y dir 2 (via 1)
    cache = accederMemoria(cache, 0);
    cache = accederMemoria(cache, 2);
    // Re-accedemos dir 0 para que dir 2 quede como LRU
    cache = accederMemoria(cache, 0);
    // Ahora dir 4 entra al conjunto 0 y debe expulsar a dir 2
    cache = accederMemoria(cache, 4);
    expect(cache.historial[0].acierto).toBe(false);
    expect(cache.historial[0].reemplazoDireccion).toBe(2);
  });
});
