import { describe, expect, test } from 'vitest';
import { avancePorGrupo, calcularRacha, diaLocal, siguienteLeccion } from './inicio';

describe('racha', () => {
  test('cuenta los días seguidos que terminan hoy', () => {
    expect(calcularRacha(['2026-11-26', '2026-11-27', '2026-11-28'], '2026-11-28')).toBe(3);
  });

  test('no se rompe si hoy aún no se estudia, pero ayer sí', () => {
    expect(calcularRacha(['2026-11-26', '2026-11-27'], '2026-11-28')).toBe(2);
  });

  test('se rompe con un día completo sin estudiar y cruza meses', () => {
    expect(calcularRacha(['2026-11-25', '2026-11-28'], '2026-11-28')).toBe(1);
    expect(calcularRacha(['2026-11-25'], '2026-11-28')).toBe(0);
    expect(calcularRacha(['2026-11-30', '2026-12-01'], '2026-12-01')).toBe(2);
  });

  test('usa el día de México y no el de UTC', () => {
    expect(diaLocal(new Date('2026-11-29T03:00:00Z'))).toBe('2026-11-28');
  });
});

const catalogo = [
  { id: 'materias/fp27/01', titulo: 'Uno', url: '/materias/fp27/01/', grupo: 'FP27' },
  { id: 'materias/fp27/02', titulo: 'Dos', url: '/materias/fp27/02/', grupo: 'FP27' },
  { id: 'ruta/seguridad/01', titulo: 'Tres', url: '/ruta/seguridad/01/', grupo: 'Ciberseguridad' },
];

describe('siguiente lección', () => {
  test('sin historial, propone la primera del catálogo', () => {
    expect(siguienteLeccion(catalogo, [])).toEqual({ leccion: catalogo[0], continuar: false });
  });

  test('prefiere la última que quedó a medias', () => {
    const registros = [
      { leccion: 'materias/fp27/01', porcentaje: 40, ultima_visita: '2026-11-27T10:00:00Z' },
      { leccion: 'ruta/seguridad/01', porcentaje: 20, ultima_visita: '2026-11-28T10:00:00Z' },
    ];
    expect(siguienteLeccion(catalogo, registros)).toEqual({ leccion: catalogo[2], continuar: true });
  });

  test('si las abiertas están terminadas, sigue con la primera sin abrir; ignora lecciones que ya no existen', () => {
    const registros = [
      { leccion: 'materias/fp27/01', porcentaje: 100 },
      { leccion: 'materias/vieja/01', porcentaje: 10 },
    ];
    expect(siguienteLeccion(catalogo, registros)).toEqual({ leccion: catalogo[1], continuar: false });
    expect(siguienteLeccion(catalogo, catalogo.map(({ id }) => ({ leccion: id, porcentaje: 100 })))).toBeNull();
  });
});

test('promedia el avance de cada grupo', () => {
  const avance = new Map([['materias/fp27/01', 100], ['materias/fp27/02', 50]]);
  expect(avancePorGrupo(catalogo, avance)).toEqual([
    { grupo: 'FP27', lecciones: 2, porcentaje: 75 },
    { grupo: 'Ciberseguridad', lecciones: 1, porcentaje: 0 },
  ]);
});
