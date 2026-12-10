import { describe, expect, it } from 'vitest';
import {
  CSV_INEGI_AGS_2020,
  agruparDatos,
  generarCodigoPandas,
  parsearCsvInegi,
} from './logica';

describe('agrupador-datos logica', () => {
  it('parsea los 11 municipios reales de Aguascalientes del Censo 2020', () => {
    const filas = parsearCsvInegi(CSV_INEGI_AGS_2020);
    expect(filas).toHaveLength(11);

    const totalPoblacion = filas.reduce((acc, f) => acc + f.poblacion, 0);
    expect(totalPoblacion).toBe(1_425_607);
  });

  it('agrupa por rango de poblacion con suma y orden descendente', () => {
    const filas = parsearCsvInegi(CSV_INEGI_AGS_2020);
    const { filasFiltradas, grupos } = agruparDatos(filas, {
      filtroPoblacionMin: 0,
      agruparPor: 'rango_poblacion',
      metrica: 'poblacion',
      operacion: 'sum',
      orden: 'desc',
    });

    expect(filasFiltradas).toHaveLength(11);
    expect(grupos).toHaveLength(3);
    expect(grupos[0].grupo).toBe('Mayor a 100 mil');
    expect(grupos[0].valor).toBe(948_990 + 129_929);
    expect(grupos[0].conteo).toBe(2);
  });

  it('filtra municipios por poblacion minima y calcula promedio', () => {
    const filas = parsearCsvInegi(CSV_INEGI_AGS_2020);
    const { filasFiltradas, grupos } = agruparDatos(filas, {
      filtroPoblacionMin: 50_000,
      agruparPor: 'rango_poblacion',
      metrica: 'poblacion',
      operacion: 'mean',
      orden: 'asc',
    });

    expect(filasFiltradas).toHaveLength(6);
    expect(grupos[0].grupo).toBe('30 mil a 100 mil');
    expect(grupos[0].conteo).toBe(4);
  });

  it('calcula conteo y minimo correctamente', () => {
    const filas = parsearCsvInegi(CSV_INEGI_AGS_2020);
    const resMin = agruparDatos(filas, {
      filtroPoblacionMin: 0,
      agruparPor: 'rango_poblacion',
      metrica: 'viviendas_habitadas',
      operacion: 'min',
      orden: 'asc',
    });

    expect(resMin.grupos[0].valor).toBe(2381);
  });

  it('genera el equivalente en pandas con filtro cuando aplica', () => {
    const codigo = generarCodigoPandas({
      filtroPoblacionMin: 30_000,
      agruparPor: 'rango_poblacion',
      metrica: 'poblacion',
      operacion: 'sum',
      orden: 'desc',
    });

    expect(codigo).toContain('df[df["poblacion"] >= 30000]');
    expect(codigo).toContain('.groupby("rango_poblacion")["poblacion"]');
    expect(codigo).toContain('.agg("sum")');
    expect(codigo).toContain('ascending=False');
  });
});
