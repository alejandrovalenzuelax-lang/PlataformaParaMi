import { describe, expect, test } from 'vitest';
import { bloquesMaterias, catalogoMaterias, materias } from './materias';

describe('materias', () => {
  test('agrupa bloque actual primero y cubre todas las claves de los 5 bloques sin duplicados', () => {
    expect(bloquesMaterias.map((b) => b.id)).toEqual([
      'actual',
      'bloque-2',
      'bloque-3',
      'bloque-4',
      'bloque-5',
    ]);
    expect(Object.keys(materias)).toHaveLength(30);
    expect(catalogoMaterias).toHaveLength(30);

    const clavesUnicas = new Set(catalogoMaterias.map((m) => m.clave));
    expect(clavesUnicas.size).toBe(30);
    for (const clave of ['fa06', 'fp28', 'fp29', 'fp30', 'fp31', 'fp32'] as const) {
      expect(catalogoMaterias.find((m) => m.clave === clave)?.bloque).toBe('bloque-2');
    }
    for (const clave of ['fa07', 'fi39', 'fo20', 'fp33', 'fp34', 'fp35'] as const) {
      expect(catalogoMaterias.find((m) => m.clave === clave)?.bloque).toBe('bloque-3');
    }
    for (const clave of ['fa08', 'fi40', 'fi41', 'fo21', 'fp36', 'fp37'] as const) {
      expect(catalogoMaterias.find((m) => m.clave === clave)?.bloque).toBe('bloque-4');
    }
    for (const clave of ['fa09', 'fi42', 'fi43', 'fi44', 'fi45', 'fp38'] as const) {
      expect(catalogoMaterias.find((m) => m.clave === clave)?.bloque).toBe('bloque-5');
    }
  });
});
