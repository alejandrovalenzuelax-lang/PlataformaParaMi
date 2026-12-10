import { describe, expect, it } from 'vitest';
import { calcularAarrr } from './logica';

describe('embudo AARRR y unidad economica', () => {
  it('calcula etapas del embudo y LTV/CAC saludable en un escenario equilibrado', () => {
    const res = calcularAarrr({
      visitantes: 2000,
      tasaActivacionPct: 30,
      tasaRetencionPct: 50,
      tasaPagoPct: 20,
      tasaRecomendacionPct: 15,
      gastoMarketing: 12000,
      arpuMensual: 350,
      margenBrutoPct: 80,
      churnMensualPct: 5,
    });
    expect(res.activados).toBe(600);
    expect(res.retenidos).toBe(300);
    expect(res.clientesPago).toBe(60);
    expect(res.cac).toBe(200);
    expect(res.ltv).toBe(5600);
    expect(res.diagnostico).toBe('saludable');
  });

  it('marca como insostenible cuando el CAC supera al LTV', () => {
    const res = calcularAarrr({
      visitantes: 500,
      tasaActivacionPct: 20,
      tasaRetencionPct: 20,
      tasaPagoPct: 10,
      tasaRecomendacionPct: 0,
      gastoMarketing: 15000,
      arpuMensual: 100,
      margenBrutoPct: 50,
      churnMensualPct: 20,
    });
    expect(res.relacionLtvCac).toBeLessThan(1);
    expect(res.diagnostico).toBe('insostenible');
  });
});
