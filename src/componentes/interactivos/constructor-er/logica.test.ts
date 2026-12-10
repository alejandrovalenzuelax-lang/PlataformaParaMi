import { describe, expect, test } from 'vitest';
import { ESCENARIOS_ER, proponerTablasRelacionales } from './logica';

describe('constructor-er', () => {
  test('genera FK en el lado N para relación 1:N', () => {
    const res = proponerTablasRelacionales(ESCENARIOS_ER[0], '1:N');
    expect(res.tablas).toHaveLength(2);
    expect(res.tablas[1].columnas.some((c) => c.includes('cliente_id (FK'))).toBe(true);
  });

  test('crea tabla intermedia compuesta para relación N:M', () => {
    const res = proponerTablasRelacionales(ESCENARIOS_ER[1], 'N:M');
    expect(res.tablas).toHaveLength(3);
    expect(res.tablas[2].nombre).toBe('estudiante_curso');
    expect(res.tablas[2].columnas.some((c) => c.includes('estudiante_id'))).toBe(true);
    expect(res.tablas[2].columnas.some((c) => c.includes('curso_id'))).toBe(true);
  });

  test('agrega restricción UNIQUE en la FK para relación 1:1', () => {
    const res = proponerTablasRelacionales(ESCENARIOS_ER[2], '1:1');
    expect(res.tablas).toHaveLength(2);
    expect(res.tablas[1].columnas.some((c) => c.includes('UNIQUE'))).toBe(true);
  });
});
