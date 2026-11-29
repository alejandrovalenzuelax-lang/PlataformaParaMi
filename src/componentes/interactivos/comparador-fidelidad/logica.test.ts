import { describe, expect, it } from 'vitest';
import {
  calcularAvanceChecklist,
  CHECKLIST_PRUEBA_USUARIOS,
  ETAPAS_PROTOTIPO,
  obtenerEtapaPorId,
} from './logica';

describe('comparador de fidelidad de prototipos (FA05)', () => {
  it('incluye las tres etapas clásicas de prototipado', () => {
    expect(ETAPAS_PROTOTIPO.map((e) => e.id)).toEqual(['boceto', 'wireframe', 'alta-fidelidad']);
    expect(obtenerEtapaPorId('wireframe').titulo).toContain('Wireframe');
  });

  it('calcula correctamente el porcentaje de avance de la guía de pruebas con usuarios', () => {
    expect(calcularAvanceChecklist({})).toEqual({
      completados: 0,
      total: CHECKLIST_PRUEBA_USUARIOS.length,
      porcentaje: 0,
    });
    const parcial = calcularAvanceChecklist({ tarea: true, personas: true });
    expect(parcial.completados).toBe(2);
    expect(parcial.porcentaje).toBe(40);
  });
});
