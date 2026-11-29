export type IdPartePc = 'placa-base' | 'cpu' | 'ram' | 'ssd' | 'gpu' | 'fuente';

export interface ParteComputadora {
  id: IdPartePc;
  nombre: string;
  rolCorto: string;
  descripcion: string;
  bus: string;
  colorHex: number;
  colorCss: string;
  dimensiones: [number, number, number];
  posicionNormal: [number, number, number];
  posicionExplotada: [number, number, number];
}

export const PARTES_COMPUTADORA: ParteComputadora[] = [
  {
    id: 'placa-base',
    nombre: 'Placa base (Motherboard)',
    rolCorto: 'Interconexión principal',
    descripcion:
      'Circuito impreso que conecta al procesador, la memoria, el almacenamiento y los periféricos mediante buses de datos, direcciones y control.',
    bus: 'Buses PCIe, DDR y chipset',
    colorHex: 0x1e3a5f,
    colorCss: '#1E3A5F',
    dimensiones: [4.2, 0.16, 3.2],
    posicionNormal: [0, 0, 0],
    posicionExplotada: [0, -0.8, 0],
  },
  {
    id: 'cpu',
    nombre: 'Procesador (CPU)',
    rolCorto: 'Ejecución de instrucciones',
    descripcion:
      'Contiene la unidad de control, la ALU, los registros y la caché L1/L2/L3. Ejecuta el ciclo de búsqueda, decodificación y ejecución miles de millones de veces por segundo.',
    bus: 'Socket CPU ↔ caché y controlador de memoria',
    colorHex: 0x1652c9,
    colorCss: '#1652C9',
    dimensiones: [0.95, 0.24, 0.95],
    posicionNormal: [-0.4, 0.2, -0.45],
    posicionExplotada: [-0.4, 1.35, -0.45],
  },
  {
    id: 'ram',
    nombre: 'Memoria RAM',
    rolCorto: 'Memoria principal volátil',
    descripcion:
      'Almacena los programas y datos activos mientras la computadora está encendida. Es mucho más rápida que un SSD, pero pierde su contenido sin energía.',
    bus: 'Canal DDR (alta velocidad, acceso aleatorio)',
    colorHex: 0x156e3e,
    colorCss: '#156E3E',
    dimensiones: [0.35, 0.55, 1.65],
    posicionNormal: [0.95, 0.35, -0.35],
    posicionExplotada: [1.55, 1.0, -0.35],
  },
  {
    id: 'ssd',
    nombre: 'Unidad SSD NVMe',
    rolCorto: 'Almacenamiento permanente',
    descripcion:
      'Guarda el sistema operativo, tus archivos y programas de forma persistente usando memoria flash sin partes móviles.',
    bus: 'Ranura M.2 sobre PCIe',
    colorHex: 0x0e6278,
    colorCss: '#0E6278',
    dimensiones: [1.1, 0.12, 0.42],
    posicionNormal: [-0.2, 0.14, 0.45],
    posicionExplotada: [-0.2, 0.65, 0.95],
  },
  {
    id: 'gpu',
    nombre: 'Tarjeta gráfica (GPU)',
    rolCorto: 'Cómputo paralelo masivo',
    descripcion:
      'Especializada en procesar miles de operaciones en paralelo: renderizado 3D, video y entrenamiento o inferencia de modelos de Machine Learning.',
    bus: 'Ranura PCIe x16',
    colorHex: 0x434d5e,
    colorCss: '#434D5E',
    dimensiones: [2.4, 0.52, 0.72],
    posicionNormal: [-0.35, 0.38, 1.05],
    posicionExplotada: [-0.35, 1.15, 1.75],
  },
  {
    id: 'fuente',
    nombre: 'Fuente de poder (PSU)',
    rolCorto: 'Regulación eléctrica',
    descripcion:
      'Convierte la corriente alterna de la toma eléctrica en voltajes continuos estables (3.3 V, 5 V y 12 V) para alimentar cada componente.',
    bus: 'Líneas de alimentación ATX / EPS / PCIe',
    colorHex: 0x9a4a06,
    colorCss: '#9A4A06',
    dimensiones: [1.25, 0.72, 1.1],
    posicionNormal: [1.45, 0.38, 0.95],
    posicionExplotada: [2.25, 0.38, 1.5],
  },
];

export function obtenerPartePorId(id: IdPartePc): ParteComputadora {
  return PARTES_COMPUTADORA.find((p) => p.id === id) ?? PARTES_COMPUTADORA[0];
}

export function posicionActualParte(parte: ParteComputadora, explotada: boolean): [number, number, number] {
  return explotada ? parte.posicionExplotada : parte.posicionNormal;
}
