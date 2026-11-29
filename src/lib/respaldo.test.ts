import { describe, expect, test } from 'vitest';
import { armarRespaldo, leerRespaldo } from './respaldo';

const ahora = new Date('2026-11-28T18:00:00Z');

describe('respaldo', () => {
  test('ida y vuelta: las fechas de las tarjetas vuelven como Date y el texto no se toca', () => {
    const tarjeta = {
      id: 't1', leccion: 'materias/fp27/01', frente: '2026-11-28T18:00:00.000Z', reverso: 'Dos unos',
      estado: { dueAt: new Date('2026-11-30T12:00:00Z'), reps: 1 },
    };
    const respaldo = armarRespaldo({
      'plataforma-para-mi': { tarjetas: [tarjeta], dias: [{ fecha: '2026-11-28' }] },
      'plataforma-para-mi-notas': { notas: [{ id: 'n1', nota: 'Repasar la ALU' }] },
    }, { tema: 'oscuro' }, ahora);

    const leido = leerRespaldo(JSON.stringify(respaldo));
    const [vuelta] = leido.datos['plataforma-para-mi']!.tarjetas as typeof tarjeta[];
    expect(vuelta.estado.dueAt).toBeInstanceOf(Date);
    expect(vuelta.estado.dueAt.toISOString()).toBe('2026-11-30T12:00:00.000Z');
    expect(vuelta.frente).toBe('2026-11-28T18:00:00.000Z');
    expect(leido.datos['plataforma-para-mi']!.dias).toEqual([{ fecha: '2026-11-28' }]);
    expect(leido.preferencias).toEqual({ tema: 'oscuro' });
    expect(leido.exportado).toBe(ahora.toISOString());
  });

  test('rechaza archivos que no son un respaldo de la plataforma', () => {
    expect(() => leerRespaldo('no es json')).toThrow('JSON válido');
    expect(() => leerRespaldo('{"formato":"otra","version":1,"datos":{}}')).toThrow('no es un respaldo');
    expect(() => leerRespaldo('{"formato":"plataforma-para-mi","version":2,"datos":{}}')).toThrow('no es un respaldo');
  });

  test('rechaza bases o almacenes desconocidos y registros que no son objetos', () => {
    const base = { formato: 'plataforma-para-mi', version: 1, exportado: ahora.toISOString() };
    expect(() => leerRespaldo(JSON.stringify({ ...base, datos: { 'otra-base': {} } }))).toThrow('base desconocida');
    expect(() => leerRespaldo(JSON.stringify({ ...base, datos: { 'plataforma-para-mi': { secretos: [] } } }))).toThrow('almacén desconocido');
    expect(() => leerRespaldo(JSON.stringify({ ...base, datos: { 'plataforma-para-mi': { dias: ['2026-11-28'] } } }))).toThrow('formato válido');
  });
});
