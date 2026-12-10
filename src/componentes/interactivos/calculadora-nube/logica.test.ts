import { describe, expect, it } from 'vitest';
import { ESCENARIOS_NUBE, evaluarCostosNube } from './logica';

describe('calculadora-nube logica', () => {
  it('mantiene $0 en todos los proveedores para el escenario de plataforma personal', () => {
    const resultados = evaluarCostosNube(ESCENARIOS_NUBE[0].parametros);
    expect(resultados).toHaveLength(4);
    for (const r of resultados) {
      expect(r.dentroDeGratis).toBe(true);
      expect(r.costoEstimadoUsd).toBe(0);
    }
  });

  it('calcula costo excedente en AWS Lambda y GitHub Actions cuando se supera la cuota', () => {
    const resultados = evaluarCostosNube(ESCENARIOS_NUBE[2].parametros);

    const cf = resultados.find((r) => r.id === 'cloudflare-pages-workers')!;
    const lambda = resultados.find((r) => r.id === 'aws-lambda')!;
    const run = resultados.find((r) => r.id === 'google-cloud-run')!;
    const actions = resultados.find((r) => r.id === 'github-actions')!;

    expect(cf.dentroDeGratis).toBe(false);
    expect(lambda.dentroDeGratis).toBe(false);
    expect(lambda.costoEstimadoUsd).toBeGreaterThan(0);
    expect(run.dentroDeGratis).toBe(false);
    expect(actions.dentroDeGratis).toBe(false);
    expect(actions.costoEstimadoUsd).toBeCloseTo(3.6, 2);
  });

  it('no cobra minutos en GitHub Actions cuando el repositorio es publico', () => {
    const resultados = evaluarCostosNube({
      peticionesDinamicasMes: 1000,
      duracionMs: 100,
      memoriaGb: 0.256,
      buildsMes: 50,
      minutosCiMes: 10_000,
      repoPrivado: false,
    });

    const actions = resultados.find((r) => r.id === 'github-actions')!;
    expect(actions.dentroDeGratis).toBe(true);
    expect(actions.costoEstimadoUsd).toBe(0);
  });
});
