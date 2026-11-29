export interface MunicipioCensal {
  clave: string;
  municipio: string;
  poblacion: number;
  viviendasHabitadas: number;
}

export const indicadoresCenso = {
  poblacion: 'Población total',
  viviendasHabitadas: 'Viviendas habitadas',
  habitantesPorVivienda: 'Habitantes por vivienda habitada',
} as const;

export type IndicadorCenso = keyof typeof indicadoresCenso;

export function resumirCenso(municipios: readonly MunicipioCensal[], indicador: IndicadorCenso, clave?: string) {
  const seleccion = clave ? municipios.filter((municipio) => municipio.clave === clave) : municipios;
  const calcular = ({ poblacion, viviendasHabitadas }: Pick<MunicipioCensal, 'poblacion' | 'viviendasHabitadas'>) =>
    indicador === 'habitantesPorVivienda'
      ? (viviendasHabitadas > 0 ? poblacion / viviendasHabitadas : null)
      : indicador === 'poblacion' ? poblacion : viviendasHabitadas;

  const sumas = seleccion.reduce(
    (total, municipio) => ({
      poblacion: total.poblacion + municipio.poblacion,
      viviendasHabitadas: total.viviendasHabitadas + municipio.viviendasHabitadas,
    }),
    { poblacion: 0, viviendasHabitadas: 0 },
  );
  const filas = seleccion.map((municipio) => ({ ...municipio, valor: calcular(municipio) }))
    .sort((a, b) => (b.valor ?? -1) - (a.valor ?? -1) || a.clave.localeCompare(b.clave));

  return { filas, total: seleccion.length ? calcular(sumas) : null };
}
