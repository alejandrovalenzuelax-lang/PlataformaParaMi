import { describe, expect, it } from 'vitest';
import { EJEMPLOS_SQL, ejecutarConsultaSql } from './logica';

describe('consultas-sql / logica', () => {
  it('ejecuta SELECT con WHERE y ORDER BY DESC correctamente', () => {
    const res = ejecutarConsultaSql(
      "SELECT id, producto, total FROM pedidos WHERE estado = 'pagado' ORDER BY total DESC",
    );
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.columnas).toEqual(['id', 'producto', 'total']);
    expect(res.totalFilas).toBe(4);
    expect(res.filas[0].total).toBe(6800);
  });

  it('ejecuta JOIN entre pedidos y clientes usando datos ficticios', () => {
    const res = ejecutarConsultaSql(
      'SELECT clientes.nombre, pedidos.producto FROM pedidos JOIN clientes ON pedidos.cliente_id = clientes.id WHERE pedidos.id = 101',
    );
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.totalFilas).toBe(1);
    expect(res.filas[0]['clientes.nombre']).toBe('Café de ejemplo A');
  });

  it('agrupa con GROUP BY y calcula COUNT y SUM', () => {
    const res = ejecutarConsultaSql(
      'SELECT categoria, COUNT(*) AS cantidad, SUM(total) AS ingresos FROM pedidos GROUP BY categoria ORDER BY ingresos DESC',
    );
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.filas[0]).toEqual({ categoria: 'web', cantidad: 3, ingresos: 14500 });
  });

  it('rechaza consultas que no sean SELECT y valida todos los ejemplos precargados', () => {
    const rechazo = ejecutarConsultaSql('DROP TABLE pedidos');
    expect(rechazo.ok).toBe(false);

    for (const ejemplo of EJEMPLOS_SQL) {
      const r = ejecutarConsultaSql(ejemplo.consulta);
      expect(r.ok).toBe(true);
    }
  });
});
