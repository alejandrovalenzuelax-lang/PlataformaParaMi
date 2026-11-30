import { describe, expect, it } from 'vitest';
import censo from '../componentes/interactivos/tablero-fo19/censo-aguascalientes-2020.json';
import { resumirCenso } from './fo19';

describe('tablero FO19', () => {
  it('concilia los municipios únicos con los totales de la fila estatal de ITER', () => {
    expect(new Set(censo.municipios.map(({ clave }) => clave)).size).toBe(11);
    const poblacion = resumirCenso(censo.municipios, 'poblacion');
    expect(poblacion.total).toBe(1_425_607);
    expect(poblacion.filas[0]).toMatchObject({ clave: '01001', valor: 948_990 });
    expect(resumirCenso(censo.municipios, 'viviendasHabitadas').total).toBe(386_671);
  });

  it('calcula la razón estatal con las dos sumas y concentra el filtro en un municipio', () => {
    expect(resumirCenso(censo.municipios, 'habitantesPorVivienda').total)
      .toBeCloseTo(1_425_607 / 386_671);
    const cosio = resumirCenso(censo.municipios, 'habitantesPorVivienda', '01004');
    expect(cosio.filas).toHaveLength(1);
    expect(cosio.total).toBeCloseTo(17_000 / 3_938);
  });

  it('representa como ausentes una selección sin filas o una razón sin viviendas', () => {
    expect(resumirCenso(censo.municipios, 'poblacion', '00000')).toEqual({ filas: [], total: null });
    const sinViviendas = [{ clave: '001', municipio: 'Ejemplo', poblacion: 1, viviendasHabitadas: 0 }];
    expect(resumirCenso(sinViviendas, 'habitantesPorVivienda')).toMatchObject({
      filas: [{ valor: null }],
      total: null,
    });
  });
});
