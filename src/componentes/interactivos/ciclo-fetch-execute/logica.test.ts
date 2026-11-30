import { describe, expect, it } from 'vitest';
import { avanzarPasoCpu, crearEstadoInicialCpu } from './logica';

describe('ciclo de búsqueda y ejecución (CPU)', () => {
  it('ejecuta el programa completo (5 + 7) y guarda 12 en RAM[6] antes de HALT', () => {
    let estado = crearEstadoInicialCpu();
    let pasos = 0;

    while (!estado.detenido && pasos < 30) {
      estado = avanzarPasoCpu(estado);
      pasos++;
    }

    expect(estado.detenido).toBe(true);
    expect(estado.acc).toBe(12);
    expect(estado.memoria[6].valor).toBe(12);
    expect(pasos).toBe(15); // 3 instrucciones completas (4 pasos c/u) + HALT (3 pasos)
  });

  it('no modifica el estado una vez detenido', () => {
    let estado = crearEstadoInicialCpu();
    for (let i = 0; i < 20; i++) estado = avanzarPasoCpu(estado);
    const congelado = avanzarPasoCpu(estado);
    expect(congelado).toBe(estado);
  });
});
