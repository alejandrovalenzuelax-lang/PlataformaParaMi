import { describe, expect, test } from 'vitest';
import { armarRespaldo, leerRespaldo } from './respaldo';
import { prepararTarjeta, programarTarjeta } from './repaso';

const ahora = new Date('2026-11-28T18:00:00Z');

describe('respaldo', () => {
  test('ida y vuelta: las fechas de las tarjetas vuelven como Date y el texto no se toca', () => {
    const tarjeta = programarTarjeta(prepararTarjeta('materias/fp27/01', {
      frente: '2026-11-28T18:00:00.000Z', reverso: 'Dos unos',
    }, ahora), 'Fácil', ahora);
    const respaldo = armarRespaldo({
      'plataforma-para-mi': { tarjetas: [tarjeta], dias: [{ fecha: '2026-11-28' }] },
    }, { tema: 'oscuro' }, ahora);

    const leido = leerRespaldo(JSON.stringify(respaldo));
    const [vuelta] = leido.datos['plataforma-para-mi']!.tarjetas as typeof tarjeta[];
    expect(vuelta.estado.dueAt).toBeInstanceOf(Date);
    expect(vuelta.estado.dueAt).toEqual(tarjeta.estado.dueAt);
    expect(vuelta.ultimoRepaso?.reviewTime).toEqual(ahora);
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

  test('valida y conserva listas de verificación de proyectos puente', () => {
    const estado = {
      proyecto: 'sitios-para-negocios',
      pasos: ['entrevista', 'boceto'],
      actualizado: ahora.toISOString(),
    };
    const respaldo = armarRespaldo({ 'plataforma-para-mi-proyectos': { proyectos: [estado] } }, {}, ahora);
    const leido = leerRespaldo(JSON.stringify(respaldo));
    expect(leido.datos['plataforma-para-mi-proyectos']!.proyectos).toEqual([estado]);
  });

  test('valida y conserva resultados de exámenes de práctica', () => {
    const examen = {
      id: 'ex-1',
      materia: 'fp27',
      fecha: ahora.toISOString(),
      aciertos: 4,
      total: 5,
      duracionSegundos: 120,
      conTiempo: true,
      porUnidad: [
        { leccion: 'materias/fp27/01', unidad: '1. Intro', ordenUnidad: 1, aciertos: 4, total: 5, porcentaje: 80 },
      ],
    };
    const respaldo = armarRespaldo({ 'plataforma-para-mi-examenes': { examenes: [examen] } }, {}, ahora);
    const leido = leerRespaldo(JSON.stringify(respaldo));
    expect(leido.datos['plataforma-para-mi-examenes']!.examenes).toEqual([examen]);

    const invalido = {
      formato: 'plataforma-para-mi',
      version: 1,
      exportado: ahora.toISOString(),
      datos: { 'plataforma-para-mi-examenes': { examenes: [{ id: '', materia: 'fp27' }] } },
    };
    expect(() => leerRespaldo(JSON.stringify(invalido))).toThrow('formato válido');
  });

  test('tolera respaldo vacío válido y rechaza JSON truncado o fechas dañadas', () => {
    const vacio = armarRespaldo({}, {}, ahora);
    const leido = leerRespaldo(JSON.stringify(vacio));
    expect(leido.datos).toEqual({});
    expect(leido.preferencias).toEqual({});

    expect(() => leerRespaldo('{"formato":"plataforma-para-mi","version":1')).toThrow('JSON válido');
    expect(() => leerRespaldo('')).toThrow('JSON válido');
    expect(() => leerRespaldo('null')).toThrow('no es un respaldo');
  });

  test('acepta respaldos sin días de estudio y rechaza días que no existen', () => {
    const con = (preferencias: unknown) => JSON.stringify(armarRespaldo({}, preferencias, ahora));
    expect(leerRespaldo(con({ tema: 'claro' })).preferencias).toEqual({ tema: 'claro' });
    expect(leerRespaldo(con(undefined)).preferencias).toBeUndefined();
    expect(leerRespaldo(con({ diasEstudio: [2, 6] })).preferencias).toEqual({ diasEstudio: [2, 6] });
    for (const diasEstudio of [[], [0], [8], ['1'], 'lunes']) {
      expect(() => leerRespaldo(con({ diasEstudio }))).toThrow('preferencias del respaldo');
    }
  });
});
