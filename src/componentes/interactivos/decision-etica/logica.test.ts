import { describe, expect, it } from 'vitest';
import {
  ESCENARIOS_FO18,
  ETIQUETAS_MARCO,
  ETIQUETAS_RIESGO,
  contarOpcionesExploradas,
  evaluarDecision,
  obtenerEscenario,
} from './logica';

describe('decision-etica / logica', () => {
  it('incluye escenarios válidos con al menos tres opciones y campos completos', () => {
    const ids = Object.keys(ESCENARIOS_FO18);
    expect(ids.length).toBeGreaterThanOrEqual(5);

    for (const escenario of Object.values(ESCENARIOS_FO18)) {
      expect(escenario.titulo.trim().length).toBeGreaterThan(0);
      expect(escenario.contexto.trim().length).toBeGreaterThan(0);
      expect(escenario.opciones.length).toBeGreaterThanOrEqual(3);

      for (const opcion of escenario.opciones) {
        expect(ETIQUETAS_MARCO[opcion.marcoPrincipal]).toBeDefined();
        expect(ETIQUETAS_RIESGO[opcion.riesgo]).toBeDefined();
        expect(opcion.consecuenciaInmediata.trim().length).toBeGreaterThan(0);
        expect(opcion.consecuenciaLargoPlazo.trim().length).toBeGreaterThan(0);
        expect(opcion.principioAcm.trim().length).toBeGreaterThan(0);
        expect(opcion.actoresAfectados.length).toBeGreaterThan(0);
      }
    }
  });

  it('evalúa una opción existente devolviendo marco, riesgo y consecuencias', () => {
    const escenario = obtenerEscenario('emisiones');
    expect(escenario).toBeDefined();

    const resultado = evaluarDecision(escenario!, 'documentar-escalar');
    expect(resultado).toBeDefined();
    expect(resultado?.marco.nombre).toBe('Deontología');
    expect(resultado?.etiquetaRiesgo).toBe('Riesgo ético bajo');
    expect(resultado?.alternativasRestantes).toBe(2);
  });

  it('devuelve undefined si la opción o el escenario no existen', () => {
    expect(obtenerEscenario('no-existe')).toBeUndefined();
    const escenario = obtenerEscenario('ubicacion')!;
    expect(evaluarDecision(escenario, 'opcion-inexistente')).toBeUndefined();
  });

  it('calcula el progreso de exploración de opciones sin exceder el total', () => {
    expect(contarOpcionesExploradas(new Set(), 3)).toEqual({
      exploradas: 0,
      total: 3,
      porcentaje: 0,
      completo: false,
    });

    expect(contarOpcionesExploradas(new Set(['a', 'b']), 3)).toEqual({
      exploradas: 2,
      total: 3,
      porcentaje: 67,
      completo: false,
    });

    expect(contarOpcionesExploradas(new Set(['a', 'b', 'c', 'd']), 3)).toEqual({
      exploradas: 3,
      total: 3,
      porcentaje: 100,
      completo: true,
    });
  });
});
