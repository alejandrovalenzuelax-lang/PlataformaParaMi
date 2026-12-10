export type FormaNormal = '0FN' | '1FN' | '2FN' | '3FN';

export type TablaEjemplo = {
  nombre: string;
  llavePrimaria: string;
  columnas: string[];
  filas: string[][];
};

export type PasoNormalizacion = {
  forma: FormaNormal;
  titulo: string;
  problemaResuelto: string;
  dependencias: string[];
  tablas: TablaEjemplo[];
};

export const PASOS_NORMALIZACION: readonly PasoNormalizacion[] = [
  {
    forma: '0FN',
    titulo: 'Tabla sin normalizar (0FN)',
    problemaResuelto: 'Todo vive mezclado en una sola hoja: grupos repetidos en una celda, datos de cliente repetidos y riesgo de inconsistencias al actualizar.',
    dependencias: ['Una sola tabla con múltiples productos metidos en la misma celda.'],
    tablas: [
      {
        nombre: 'ventas_crudo',
        llavePrimaria: 'pedido_id',
        columnas: ['pedido_id', 'cliente_id', 'cliente_nombre', 'ciudad', 'productos_y_precios'],
        filas: [
          ['101', 'C1', 'Ana Ruiz', 'Aguascalientes', 'Café ($45), Pan ($25)'],
          ['102', 'C1', 'Ana Ruiz', 'Aguascalientes', 'Café ($45)'],
        ],
      },
    ],
  },
  {
    forma: '1FN',
    titulo: 'Primera Forma Normal (1FN · valores atómicos)',
    problemaResuelto: 'Se eliminan listas dentro de celdas: cada fila representa un solo producto del pedido con llave primaria compuesta (pedido_id, producto_id).',
    dependencias: [
      'Aún hay dependencia parcial: producto_nombre y precio dependen solo de producto_id, no de toda la llave compuesta.',
    ],
    tablas: [
      {
        nombre: 'ventas_1fn',
        llavePrimaria: '(pedido_id, producto_id)',
        columnas: ['pedido_id', 'producto_id', 'producto_nombre', 'precio', 'cliente_id', 'cliente_nombre', 'ciudad'],
        filas: [
          ['101', 'P1', 'Café', '45', 'C1', 'Ana Ruiz', 'Aguascalientes'],
          ['101', 'P2', 'Pan', '25', 'C1', 'Ana Ruiz', 'Aguascalientes'],
          ['102', 'P1', 'Café', '45', 'C1', 'Ana Ruiz', 'Aguascalientes'],
        ],
      },
    ],
  },
  {
    forma: '2FN',
    titulo: 'Segunda Forma Normal (2FN · sin dependencias parciales)',
    problemaResuelto: 'Se separan los atributos que dependían solo de una parte de la llave compuesta: producto va a su propia tabla y el encabezado del pedido a otra.',
    dependencias: [
      'Aún hay dependencia transitiva en pedidos: pedido_id → cliente_id → (cliente_nombre, ciudad).',
    ],
    tablas: [
      {
        nombre: 'productos',
        llavePrimaria: 'producto_id',
        columnas: ['producto_id', 'producto_nombre', 'precio'],
        filas: [
          ['P1', 'Café', '45'],
          ['P2', 'Pan', '25'],
        ],
      },
      {
        nombre: 'pedidos_2fn',
        llavePrimaria: 'pedido_id',
        columnas: ['pedido_id', 'cliente_id', 'cliente_nombre', 'ciudad'],
        filas: [
          ['101', 'C1', 'Ana Ruiz', 'Aguascalientes'],
          ['102', 'C1', 'Ana Ruiz', 'Aguascalientes'],
        ],
      },
      {
        nombre: 'pedido_detalle',
        llavePrimaria: '(pedido_id, producto_id)',
        columnas: ['pedido_id', 'producto_id', 'cantidad'],
        filas: [
          ['101', 'P1', '1'],
          ['101', 'P2', '1'],
          ['102', 'P1', '1'],
        ],
      },
    ],
  },
  {
    forma: '3FN',
    titulo: 'Tercera Forma Normal (3FN · sin dependencias transitivas)',
    problemaResuelto: 'Se separa clientes de pedidos: si Ana Ruiz cambia de ciudad, se actualiza en una sola fila sin contradicciones.',
    dependencias: [
      'Cada atributo no clave depende únicamente de la llave primaria completa y de nada más.',
    ],
    tablas: [
      {
        nombre: 'clientes',
        llavePrimaria: 'cliente_id',
        columnas: ['cliente_id', 'cliente_nombre', 'ciudad'],
        filas: [['C1', 'Ana Ruiz', 'Aguascalientes']],
      },
      {
        nombre: 'productos',
        llavePrimaria: 'producto_id',
        columnas: ['producto_id', 'producto_nombre', 'precio'],
        filas: [
          ['P1', 'Café', '45'],
          ['P2', 'Pan', '25'],
        ],
      },
      {
        nombre: 'pedidos',
        llavePrimaria: 'pedido_id',
        columnas: ['pedido_id', 'cliente_id (FK)'],
        filas: [
          ['101', 'C1'],
          ['102', 'C1'],
        ],
      },
      {
        nombre: 'pedido_detalle',
        llavePrimaria: '(pedido_id, producto_id)',
        columnas: ['pedido_id', 'producto_id', 'cantidad'],
        filas: [
          ['101', 'P1', '1'],
          ['101', 'P2', '1'],
          ['102', 'P1', '1'],
        ],
      },
    ],
  },
];

export function obtenerPasoNormalizacion(forma: FormaNormal): PasoNormalizacion {
  return PASOS_NORMALIZACION.find((p) => p.forma === forma) ?? PASOS_NORMALIZACION[0];
}
