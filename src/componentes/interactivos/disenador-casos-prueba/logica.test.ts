import { describe, expect, test } from 'vitest';
import { calcularEnvio, evaluarCoberturaCasos, VALORES_LIMITE } from './logica';

describe('disenador-casos-prueba', () => {
  test('clasifica correctamente cada partición y frontera', () => {
    expect(calcularEnvio(-1)).toMatchObject({ valido: false, envio: null, particion: 'invalido' });
    expect(calcularEnvio(0)).toMatchObject({ valido: true, envio: 99, particion: 'estandar' });
    expect(calcularEnvio(499)).toMatchObject({ valido: true, envio: 99, particion: 'estandar' });
    expect(calcularEnvio(500)).toMatchObject({ valido: true, envio: 49, particion: 'descuento' });
    expect(calcularEnvio(999)).toMatchObject({ valido: true, envio: 49, particion: 'descuento' });
    expect(calcularEnvio(1000)).toMatchObject({ valido: true, envio: 0, particion: 'gratis' });
  });

  test('reporta 100 % de cobertura cuando se prueban todos los valores límite', () => {
    const parcial = evaluarCoberturaCasos([250, 750]);
    expect(parcial.porcentajeParticiones).toBe(50);
    expect(parcial.porcentajeLimites).toBe(0);
    expect(parcial.completo).toBe(false);

    const total = evaluarCoberturaCasos(VALORES_LIMITE);
    expect(total.porcentajeParticiones).toBe(100);
    expect(total.porcentajeLimites).toBe(100);
    expect(total.completo).toBe(true);
  });
});
