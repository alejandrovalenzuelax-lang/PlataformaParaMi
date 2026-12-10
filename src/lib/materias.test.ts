import { describe, expect, test } from 'vitest';
import { bloquesMaterias, catalogoMaterias, materias } from './materias';

describe('materias', () => {
  test('agrupa bloque actual primero y cubre todas las claves sin duplicados', () => {
    expect(bloquesMaterias[0].id).toBe('actual');
    expect(bloquesMaterias[1].id).toBe('bloque-2');
    expect(bloquesMaterias[2].id).toBe('bloque-3');
    expect(Object.keys(materias)).toHaveLength(18);
    expect(catalogoMaterias).toHaveLength(18);

    const clavesUnicas = new Set(catalogoMaterias.map((m) => m.clave));
    expect(clavesUnicas.size).toBe(18);
    for (const clave of ['fa06', 'fp28', 'fp29', 'fp30', 'fp31', 'fp32'] as const) {
      expect(catalogoMaterias.find((m) => m.clave === clave)?.bloque).toBe('bloque-2');
    }
    for (const clave of ['fa07', 'fi39', 'fo20', 'fp33', 'fp34', 'fp35'] as const) {
      expect(catalogoMaterias.find((m) => m.clave === clave)?.bloque).toBe('bloque-3');
    }
  });
});
