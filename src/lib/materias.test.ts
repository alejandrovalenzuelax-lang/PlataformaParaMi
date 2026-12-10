import { describe, expect, test } from 'vitest';
import { bloquesMaterias, catalogoMaterias, materias } from './materias';

describe('materias', () => {
  test('agrupa bloque actual primero y cubre todas las claves sin duplicados', () => {
    expect(bloquesMaterias[0].id).toBe('actual');
    expect(bloquesMaterias[1].id).toBe('bloque-2');
    expect(Object.keys(materias)).toHaveLength(12);
    expect(catalogoMaterias).toHaveLength(12);

    const clavesUnicas = new Set(catalogoMaterias.map((m) => m.clave));
    expect(clavesUnicas.size).toBe(12);
    for (const clave of ['fa06', 'fp28', 'fp29', 'fp30', 'fp31', 'fp32'] as const) {
      expect(catalogoMaterias.find((m) => m.clave === clave)?.bloque).toBe('bloque-2');
    }
  });
});
