export type ClaveBloqueCanvas =
  | 'problema'
  | 'solucion'
  | 'propuestaValor'
  | 'ventajaInjusta'
  | 'segmentos'
  | 'metricasClave'
  | 'canales'
  | 'estructuraCostos'
  | 'fuentesIngreso';

export interface BloqueCanvasMeta {
  clave: ClaveBloqueCanvas;
  titulo: string;
  orden: number;
  ayuda: string;
}

export interface DatosCanvas {
  problema: string;
  solucion: string;
  propuestaValor: string;
  ventajaInjusta: string;
  segmentos: string;
  metricasClave: string;
  canales: string;
  estructuraCostos: string;
  fuentesIngreso: string;
}

export interface ParametrosEquilibrio {
  costosFijosMensuales: number;
  costoVariableUnitario: number;
  precioVentaUnitario: number;
  unidadesMetaMes: number;
}

export type EstadoFinanciero = 'ganancia' | 'equilibrio' | 'perdida' | 'inviable';

export interface ResultadoEquilibrio {
  viable: boolean;
  margenContribucion: number;
  unidadesEquilibrioExactas: number | null;
  unidadesEquilibrioEnteras: number | null;
  ingresoEquilibrio: number | null;
  ingresosEnMeta: number;
  costosTotalesEnMeta: number;
  utilidadEnMeta: number;
  estadoMeta: EstadoFinanciero;
  mensaje: string;
}

export interface PlantillaCanvas {
  id: string;
  nombre: string;
  canvas: DatosCanvas;
  finanzas: ParametrosEquilibrio;
}

export const BLOQUES_LEAN_CANVAS: BloqueCanvasMeta[] = [
  {
    clave: 'problema',
    titulo: '1. Problema',
    orden: 1,
    ayuda: 'Los 3 problemas principales que duele resolver hoy.',
  },
  {
    clave: 'segmentos',
    titulo: '2. Segmentos de clientes',
    orden: 2,
    ayuda: 'Quién paga y quiénes son tus primeros adoptantes.',
  },
  {
    clave: 'propuestaValor',
    titulo: '3. Propuesta de valor única',
    orden: 3,
    ayuda: 'Frase clara: por qué eres diferente y vale la pena.',
  },
  {
    clave: 'solucion',
    titulo: '4. Solución',
    orden: 4,
    ayuda: 'Las 3 capacidades mínimas del MVP para resolver el problema.',
  },
  {
    clave: 'canales',
    titulo: '5. Canales',
    orden: 5,
    ayuda: 'Cómo llegas a tus primeros clientes sin gastar de más.',
  },
  {
    clave: 'fuentesIngreso',
    titulo: '6. Fuentes de ingreso',
    orden: 6,
    ayuda: 'Modelo de cobro, precio y recurrencia.',
  },
  {
    clave: 'estructuraCostos',
    titulo: '7. Estructura de costos',
    orden: 7,
    ayuda: 'Costos fijos mensuales y costos variables por cada cliente.',
  },
  {
    clave: 'metricasClave',
    titulo: '8. Métricas clave',
    orden: 8,
    ayuda: 'Números concretos que muestran si el proyecto avanza.',
  },
  {
    clave: 'ventajaInjusta',
    titulo: '9. Ventaja difícil de copiar',
    orden: 9,
    ayuda: 'Lo que no se compra fácil: cercanía local, velocidad o comunidad.',
  },
];

export const PLANTILLAS_CANVAS: PlantillaCanvas[] = [
  {
    id: 'sitios-locales',
    nombre: 'Servicio de sitios web locales (ejemplo A)',
    canvas: {
      problema:
        'Negocios locales dependen solo de redes sociales, pierden clientes que buscan en Google y reciben cotizaciones muy caras.',
      segmentos:
        'Talleres, estéticas y fondas locales de ejemplo que llevan más de 1 año operando y aún no tienen sitio propio.',
      propuestaValor:
        'Sitio rápido en celular con horarios, mapa y botón de contacto entregado en 7 días a precio claro.',
      solucion:
        'Plantilla estática ligera, dominio propio, ficha en buscadores y soporte mensual opcional.',
      canales: 'Visitas presenciales en la colonia, demostración en teléfono y recomendaciones.',
      fuentesIngreso: 'Pago inicial por entrega de sitio + mantenimiento opcional mensual.',
      estructuraCostos:
        'Fijos: internet, transporte y herramientas ($2,400 MXN/mes). Variables: dominio y tiempo de personalización ($450 MXN/proyecto).',
      metricasClave:
        'Negocios visitados por semana, demos agendadas, sitios entregados al mes y clientes que recomiendan.',
      ventajaInjusta:
        'Atención en persona el mismo día y sitios estáticos que cargan rápido sin costos de servidor.',
    },
    finanzas: {
      costosFijosMensuales: 2400,
      costoVariableUnitario: 450,
      precioVentaUnitario: 1650,
      unidadesMetaMes: 4,
    },
  },
  {
    id: 'agenda-taller',
    nombre: 'Agenda digital para taller de ejemplo B',
    canvas: {
      problema:
        'Citas anotadas en libreta se pierden y los clientes llaman varias veces para saber si su equipo está listo.',
      segmentos: 'Talleres de reparación de ejemplo con 2 a 5 técnicos.',
      propuestaValor:
        'Registro de órdenes y aviso automático de estatus sin instalar software complejo.',
      solucion: 'Panel web con folio de orden, historial de cliente y enlace de seguimiento.',
      canales: 'Demostración directa en talleres locales y grupos de oficios.',
      fuentesIngreso: 'Suscripción mensual por taller.',
      estructuraCostos:
        'Fijos: hospedaje básico y soporte ($1,800 MXN/mes). Variables: acompañamiento de alta ($150 MXN/taller).',
      metricasClave: 'Talleres activos al mes, órdenes registradas y retención al mes 3.',
      ventajaInjusta: 'Flujo diseñado a partir de entrevistas con técnicos locales.',
    },
    finanzas: {
      costosFijosMensuales: 1800,
      costoVariableUnitario: 150,
      precioVentaUnitario: 450,
      unidadesMetaMes: 8,
    },
  },
  {
    id: 'blanco',
    nombre: 'Lienzo en blanco',
    canvas: {
      problema: '',
      solucion: '',
      propuestaValor: '',
      ventajaInjusta: '',
      segmentos: '',
      metricasClave: '',
      canales: '',
      estructuraCostos: '',
      fuentesIngreso: '',
    },
    finanzas: {
      costosFijosMensuales: 3000,
      costoVariableUnitario: 200,
      precioVentaUnitario: 800,
      unidadesMetaMes: 6,
    },
  },
];

export function sanearNumeroNoNegativo(valor: number): number {
  if (!Number.isFinite(valor) || valor < 0) return 0;
  return valor;
}

export function calcularPuntoEquilibrio(
  params: ParametrosEquilibrio,
): ResultadoEquilibrio {
  const costosFijos = sanearNumeroNoNegativo(params.costosFijosMensuales);
  const costoVariable = sanearNumeroNoNegativo(params.costoVariableUnitario);
  const precioVenta = sanearNumeroNoNegativo(params.precioVentaUnitario);
  const unidadesMeta = Math.floor(sanearNumeroNoNegativo(params.unidadesMetaMes));

  const margenContribucion = precioVenta - costoVariable;
  const ingresosEnMeta = unidadesMeta * precioVenta;
  const costosTotalesEnMeta = costosFijos + unidadesMeta * costoVariable;
  const utilidadEnMeta = ingresosEnMeta - costosTotalesEnMeta;

  if (margenContribucion <= 0) {
    return {
      viable: false,
      margenContribucion,
      unidadesEquilibrioExactas: null,
      unidadesEquilibrioEnteras: null,
      ingresoEquilibrio: null,
      ingresosEnMeta,
      costosTotalesEnMeta,
      utilidadEnMeta,
      estadoMeta: 'inviable',
      mensaje:
        'El precio de venta es menor o igual al costo variable: cada unidad vendida no cubre su propio costo.',
    };
  }

  const exactas = costosFijos === 0 ? 0 : costosFijos / margenContribucion;
  const enteras = Math.ceil(exactas);
  const ingresoEquilibrio = enteras * precioVenta;

  let estadoMeta: EstadoFinanciero = 'equilibrio';
  if (utilidadEnMeta > 0) estadoMeta = 'ganancia';
  else if (utilidadEnMeta < 0) estadoMeta = 'perdida';

  const mensaje =
    enteras === 0
      ? 'Sin costos fijos mensuales, desde la primera unidad vendida generas margen positivo.'
      : `Necesitas vender ${enteras} ${enteras === 1 ? 'unidad' : 'unidades'} al mes para cubrir tus costos fijos.`;

  return {
    viable: true,
    margenContribucion,
    unidadesEquilibrioExactas: exactas,
    unidadesEquilibrioEnteras: enteras,
    ingresoEquilibrio,
    ingresosEnMeta,
    costosTotalesEnMeta,
    utilidadEnMeta,
    estadoMeta,
    mensaje,
  };
}

export function contarBloquesCompletos(canvas: DatosCanvas): number {
  return BLOQUES_LEAN_CANVAS.filter((b) => canvas[b.clave].trim().length > 0).length;
}

export function formatearMonedaMxn(monto: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0,
  }).format(monto);
}
