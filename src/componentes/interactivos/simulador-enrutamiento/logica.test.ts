import { describe, expect, it } from 'vitest';
import { resolverRuta } from './logica';

describe('simulador de enrutamiento (longest prefix match)', () => {
  it('elige el prefijo más largo cuando varias rutas coinciden', () => {
    const res = resolverRuta('10.20.30.45');
    expect(res.valida).toBe(true);
    expect(res.coincidencias.map((r) => r.prefijo)).toEqual([24, 16, 0]);
    expect(res.ganadora?.id).toBe('r-vlan-servidores');
  });

  it('usa la ruta por defecto 0.0.0.0/0 cuando ninguna subred interna coincide', () => {
    const res = resolverRuta('198.51.100.20');
    expect(res.valida).toBe(true);
    expect(res.ganadora?.id).toBe('r-defecto');
  });

  it('rechaza direcciones IPv4 inválidas', () => {
    const res = resolverRuta('10.20.999.1');
    expect(res.valida).toBe(false);
    expect(res.ganadora).toBeNull();
  });
});
