export const practicasFo19 = {
  etl: {
    titulo: 'Ordena el flujo ETL',
    instruccion: 'Arrastra cada acción a su fase o selecciónala con el teclado.',
    opciones: {
      json: 'Publicar los registros en el JSON',
      zip: 'Guardar el ZIP y anotar la fecha',
      filtro: 'Filtrar municipios y revisar los tipos',
    },
    destinos: [
      { etiqueta: 'Extraer', solucion: 'zip' },
      { etiqueta: 'Transformar', solucion: 'filtro' },
      { etiqueta: 'Cargar', solucion: 'json' },
    ],
  },
  estrella: {
    titulo: 'Arma el esquema estrella',
    instruccion: 'Arrastra los campos a su tabla o selecciónalos con el teclado.',
    opciones: {
      conteos: 'Población y viviendas habitadas',
      corte: 'Año del levantamiento',
      lugar: 'Nombre y entidad del municipio',
    },
    destinos: [
      { etiqueta: 'Dimensión municipio', solucion: 'lugar' },
      { etiqueta: 'Hechos censo', solucion: 'conteos' },
      { etiqueta: 'Dimensión año', solucion: 'corte' },
    ],
  },
} as const;

export type PracticaFo19 = keyof typeof practicasFo19;

export function validarPracticaFo19(tipo: PracticaFo19, seleccion: readonly string[]) {
  return practicasFo19[tipo].destinos.map(({ solucion }, indice) => seleccion[indice] === solucion);
}
