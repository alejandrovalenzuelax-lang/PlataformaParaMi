import { describe, expect, it } from 'vitest';
import { ESCENARIOS_REST, evaluarCodigoHttp } from './logica';

describe('diseño REST y códigos de estado HTTP', () => {
  it('incluye al menos 8 escenarios distintos con opciones válidas', () => {
    expect(ESCENARIOS_REST.length).toBeGreaterThanOrEqual(8);
    for (const esc of ESCENARIOS_REST) {
      expect(esc.opcionesCodigo).toContain(esc.codigoCorrecto);
    }
  });

  it('evalúa correctamente aciertos y fallos para un escenario', () => {
    const acierto = evaluarCodigoHttp('crear-pedido', 201);
    expect(acierto.correcto).toBe(true);
    const fallo = evaluarCodigoHttp('sin-token', 403);
    expect(fallo.correcto).toBe(false);
    expect(fallo.escenario.codigoCorrecto).toBe(401);
  });
});
