import { describe, expect, test } from 'vitest';
import { obtenerPasoNormalizacion, PASOS_NORMALIZACION } from './logica';

describe('asistente-normalizacion', () => {
  test('recorre 0FN, 1FN, 2FN y 3FN descomponiendo progresivamente las tablas', () => {
    expect(PASOS_NORMALIZACION.map((p) => p.forma)).toEqual(['0FN', '1FN', '2FN', '3FN']);
    expect(obtenerPasoNormalizacion('0FN').tablas).toHaveLength(1);
    expect(obtenerPasoNormalizacion('1FN').tablas).toHaveLength(1);
    expect(obtenerPasoNormalizacion('2FN').tablas).toHaveLength(3);
    expect(obtenerPasoNormalizacion('3FN').tablas).toHaveLength(4);
  });
});
