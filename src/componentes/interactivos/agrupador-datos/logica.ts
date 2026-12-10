export type ColumnaAgrupacion = 'rango_poblacion' | 'nivel_ocupacion';
export type ColumnaMetrica =
  | 'poblacion'
  | 'viviendas_habitadas'
  | 'ocupantes_por_vivienda';
export type OperacionAgregacion = 'sum' | 'mean' | 'min' | 'max' | 'count';
export type DireccionOrden = 'desc' | 'asc';

export interface FilaMunicipio {
  clave: string;
  municipio: string;
  poblacion: number;
  viviendasHabitadas: number;
  ocupantesPorVivienda: number;
  rangoPoblacion: string;
  nivelOcupacion: string;
}

export interface OpcionesAgrupacion {
  filtroPoblacionMin: number;
  agruparPor: ColumnaAgrupacion;
  metrica: ColumnaMetrica;
  operacion: OperacionAgregacion;
  orden: DireccionOrden;
}

export interface FilaAgrupada {
  grupo: string;
  conteo: number;
  valor: number;
  municipios: string[];
}

export const METADATOS_FUENTE = {
  titulo: 'INEGI · Censo de Población y Vivienda 2020 (ITER Aguascalientes)',
  urlOficial: 'https://www.inegi.org.mx/programas/ccpv/2020/',
  archivoRepo: '/datos/fo20/censo-aguascalientes-2020.csv',
  fechaDescarga: '2026-11-29',
} as const;

export const CSV_INEGI_AGS_2020 = `clave,municipio,poblacion,viviendas_habitadas
01001,Aguascalientes,948990,266942
01002,Asientos,51536,12544
01003,Calvillo,58250,15556
01004,Cosío,17000,3938
01005,Jesús María,129929,33229
01006,Pabellón de Arteaga,47646,11470
01007,Rincón de Romos,57369,13584
01008,San José de Gracia,9552,2381
01009,Tepezalá,22485,5425
01010,El Llano,20853,5211
01011,San Francisco de los Romo,61997,16391`;

export function clasificarRangoPoblacion(poblacion: number): string {
  if (poblacion < 30_000) return 'Menor a 30 mil';
  if (poblacion <= 100_000) return '30 mil a 100 mil';
  return 'Mayor a 100 mil';
}

export function clasificarNivelOcupacion(ocupantes: number): string {
  if (ocupantes < 3.8) return 'Menor a 3.8 hab/viv';
  if (ocupantes <= 4.1) return '3.8 a 4.1 hab/viv';
  return 'Mayor a 4.1 hab/viv';
}

export function parsearCsvInegi(csv: string): FilaMunicipio[] {
  const lineas = csv
    .trim()
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lineas.length <= 1) return [];

  const filas: FilaMunicipio[] = [];
  for (let i = 1; i < lineas.length; i += 1) {
    const partes = lineas[i].split(',');
    if (partes.length < 4) continue;
    const clave = partes[0].trim();
    const municipio = partes[1].trim();
    const poblacion = Number(partes[2].trim());
    const viviendasHabitadas = Number(partes[3].trim());
    if (!Number.isFinite(poblacion) || !Number.isFinite(viviendasHabitadas) || viviendasHabitadas <= 0) {
      continue;
    }
    const ocupantesPorVivienda = Math.round((poblacion / viviendasHabitadas) * 100) / 100;
    filas.push({
      clave,
      municipio,
      poblacion,
      viviendasHabitadas,
      ocupantesPorVivienda,
      rangoPoblacion: clasificarRangoPoblacion(poblacion),
      nivelOcupacion: clasificarNivelOcupacion(ocupantesPorVivienda),
    });
  }

  return filas;
}

function obtenerValorMetrica(fila: FilaMunicipio, metrica: ColumnaMetrica): number {
  if (metrica === 'poblacion') return fila.poblacion;
  if (metrica === 'viviendas_habitadas') return fila.viviendasHabitadas;
  return fila.ocupantesPorVivienda;
}

function obtenerClaveGrupo(fila: FilaMunicipio, agruparPor: ColumnaAgrupacion): string {
  return agruparPor === 'rango_poblacion' ? fila.rangoPoblacion : fila.nivelOcupacion;
}

export function agruparDatos(
  filas: FilaMunicipio[],
  opciones: OpcionesAgrupacion,
): { filasFiltradas: FilaMunicipio[]; grupos: FilaAgrupada[] } {
  const minimo = Number.isFinite(opciones.filtroPoblacionMin)
    ? Math.max(0, opciones.filtroPoblacionMin)
    : 0;

  const filasFiltradas = filas.filter((f) => f.poblacion >= minimo);
  const cubetas = new Map<string, { valores: number[]; municipios: string[] }>();

  for (const fila of filasFiltradas) {
    const clave = obtenerClaveGrupo(fila, opciones.agruparPor);
    const actual = cubetas.get(clave) ?? { valores: [], municipios: [] };
    actual.valores.push(obtenerValorMetrica(fila, opciones.metrica));
    actual.municipios.push(fila.municipio);
    cubetas.set(clave, actual);
  }

  const grupos: FilaAgrupada[] = [];
  for (const [grupo, datos] of cubetas.entries()) {
    const { valores, municipios } = datos;
    let valor = 0;
    if (opciones.operacion === 'count') {
      valor = valores.length;
    } else if (opciones.operacion === 'sum') {
      valor = valores.reduce((acc, v) => acc + v, 0);
    } else if (opciones.operacion === 'mean') {
      valor = valores.reduce((acc, v) => acc + v, 0) / valores.length;
    } else if (opciones.operacion === 'min') {
      valor = Math.min(...valores);
    } else {
      valor = Math.max(...valores);
    }

    grupos.push({
      grupo,
      conteo: valores.length,
      valor: Math.round(valor * 100) / 100,
      municipios,
    });
  }

  grupos.sort((a, b) =>
    opciones.orden === 'desc' ? b.valor - a.valor : a.valor - b.valor,
  );

  return { filasFiltradas, grupos };
}

export function generarCodigoPandas(opciones: OpcionesAgrupacion): string {
  const lineas = [
    'import pandas as pd',
    'df = pd.read_csv("censo-aguascalientes-2020.csv")',
    'df["ocupantes_por_vivienda"] = df["poblacion"] / df["viviendas_habitadas"]',
  ];

  const filtro =
    opciones.filtroPoblacionMin > 0
      ? `df[df["poblacion"] >= ${opciones.filtroPoblacionMin}]`
      : 'df';

  lineas.push(
    `resultado = (`,
    `    ${filtro}`,
    `    .groupby("${opciones.agruparPor}")["${opciones.metrica}"]`,
    `    .agg("${opciones.operacion}")`,
    `    .sort_values(ascending=${opciones.orden === 'asc' ? 'True' : 'False'})`,
    `)`,
  );

  return lineas.join('\n');
}

export function formatearNumeroDatos(valor: number, decimales = 0): string {
  return new Intl.NumberFormat('es-MX', {
    maximumFractionDigits: decimales,
  }).format(valor);
}
