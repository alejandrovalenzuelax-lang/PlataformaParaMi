export interface ProductoTienda {
  sku: string;
  nombre: string;
  categoria: string;
  precioMxn: number;
  inventario: number;
}

export interface ArticuloCarrito {
  sku: string;
  cantidad: number;
}

export type TipoEntrega = 'recoger' | 'envio';

export interface ResumenPedido {
  subtotal: number;
  descuento: number;
  envio: number;
  iva: number;
  total: number;
  totalArticulos: number;
  cuponAplicado: string | null;
}

export interface PedidoSimulado {
  folio: string;
  articulos: { sku: string; nombre: string; cantidad: number; subtotal: number }[];
  resumen: ResumenPedido;
  entrega: TipoEntrega;
}

export const CATALOGO_INICIAL: ProductoTienda[] = [
  {
    sku: 'EJ-BOL-01',
    nombre: 'Bolsa tejida de manta (ejemplo)',
    categoria: 'Textil',
    precioMxn: 240,
    inventario: 6,
  },
  {
    sku: 'EJ-CAF-02',
    nombre: 'Café tostado de cooperativa 500 g (ejemplo)',
    categoria: 'Alimentos',
    precioMxn: 190,
    inventario: 8,
  },
  {
    sku: 'EJ-LIB-03',
    nombre: 'Libreta cosida a mano reciclada (ejemplo)',
    categoria: 'Papelería',
    precioMxn: 135,
    inventario: 5,
  },
  {
    sku: 'EJ-TAZ-04',
    nombre: 'Taza de cerámica esmaltada (ejemplo)',
    categoria: 'Cerámica',
    precioMxn: 280,
    inventario: 3,
  },
];

export const UMBRAL_ENVIO_GRATIS_MXN = 800;
export const COSTO_ENVIO_LOCAL_MXN = 85;
export const TASA_IVA = 0.16;

export const CUPONES_VALIDOS: Record<string, number> = {
  SOCIAL10: 0.1,
  PRUEBA15: 0.15,
};

export function agregarAlCarrito(
  catalogo: ProductoTienda[],
  carrito: ArticuloCarrito[],
  sku: string,
): { carrito: ArticuloCarrito[]; mensaje: string } {
  const producto = catalogo.find((p) => p.sku === sku);
  if (!producto) {
    return { carrito, mensaje: 'Producto no encontrado en el catálogo.' };
  }
  if (producto.inventario <= 0) {
    return { carrito, mensaje: `Sin inventario disponible para ${producto.nombre}.` };
  }

  const existente = carrito.find((item) => item.sku === sku);
  if (existente) {
    if (existente.cantidad >= producto.inventario) {
      return {
        carrito,
        mensaje: `Límite de inventario alcanzado (${producto.inventario}) para ${producto.nombre}.`,
      };
    }
    return {
      carrito: carrito.map((item) =>
        item.sku === sku ? { ...item, cantidad: item.cantidad + 1 } : item,
      ),
      mensaje: `Se sumó 1 unidad de ${producto.nombre}.`,
    };
  }

  return {
    carrito: [...carrito, { sku, cantidad: 1 }],
    mensaje: `Se agregó ${producto.nombre} al carrito.`,
  };
}

export function cambiarCantidad(
  catalogo: ProductoTienda[],
  carrito: ArticuloCarrito[],
  sku: string,
  delta: number,
): { carrito: ArticuloCarrito[]; mensaje: string } {
  const producto = catalogo.find((p) => p.sku === sku);
  const existente = carrito.find((item) => item.sku === sku);
  if (!producto || !existente) {
    return { carrito, mensaje: 'Artículo no encontrado en el carrito.' };
  }

  const nuevaCantidad = existente.cantidad + delta;
  if (nuevaCantidad <= 0) {
    return {
      carrito: carrito.filter((item) => item.sku !== sku),
      mensaje: `Se quitó ${producto.nombre} del carrito.`,
    };
  }
  if (nuevaCantidad > producto.inventario) {
    return {
      carrito,
      mensaje: `Solo hay ${producto.inventario} en inventario para ${producto.nombre}.`,
    };
  }

  return {
    carrito: carrito.map((item) =>
      item.sku === sku ? { ...item, cantidad: nuevaCantidad } : item,
    ),
    mensaje: `Cantidad actualizada a ${nuevaCantidad} para ${producto.nombre}.`,
  };
}

export function calcularResumenPedido(
  catalogo: ProductoTienda[],
  carrito: ArticuloCarrito[],
  entrega: TipoEntrega,
  codigoCupon: string,
): ResumenPedido {
  const mapaProductos = new Map(catalogo.map((p) => [p.sku, p]));
  let subtotal = 0;
  let totalArticulos = 0;

  for (const item of carrito) {
    const prod = mapaProductos.get(item.sku);
    if (!prod || item.cantidad <= 0) continue;
    subtotal += prod.precioMxn * item.cantidad;
    totalArticulos += item.cantidad;
  }

  const claveNormalizada = codigoCupon.trim().toUpperCase();
  const porcentajeDescuento =
    subtotal > 0 && claveNormalizada in CUPONES_VALIDOS
      ? CUPONES_VALIDOS[claveNormalizada]
      : 0;
  const descuento = Math.round(subtotal * porcentajeDescuento * 100) / 100;
  const baseGravable = Math.max(0, subtotal - descuento);
  const envio =
    subtotal === 0 || entrega === 'recoger' || baseGravable >= UMBRAL_ENVIO_GRATIS_MXN
      ? 0
      : COSTO_ENVIO_LOCAL_MXN;
  const iva = Math.round(baseGravable * TASA_IVA * 100) / 100;
  const total = Math.round((baseGravable + iva + envio) * 100) / 100;

  return {
    subtotal,
    descuento,
    envio,
    iva,
    total,
    totalArticulos,
    cuponAplicado: porcentajeDescuento > 0 ? claveNormalizada : null,
  };
}

export function confirmarPedidoSimulado(
  catalogo: ProductoTienda[],
  carrito: ArticuloCarrito[],
  entrega: TipoEntrega,
  codigoCupon: string,
  consecutivo: number,
): {
  exito: boolean;
  catalogoActualizado: ProductoTienda[];
  pedido: PedidoSimulado | null;
  mensaje: string;
} {
  if (carrito.length === 0) {
    return {
      exito: false,
      catalogoActualizado: catalogo,
      pedido: null,
      mensaje: 'El carrito está vacío. Agrega al menos un producto para simular el pedido.',
    };
  }

  const mapaProductos = new Map(catalogo.map((p) => [p.sku, p]));
  for (const item of carrito) {
    const prod = mapaProductos.get(item.sku);
    if (!prod || item.cantidad > prod.inventario) {
      return {
        exito: false,
        catalogoActualizado: catalogo,
        pedido: null,
        mensaje: `Inventario insuficiente para ${prod?.nombre ?? item.sku}.`,
      };
    }
  }

  const resumen = calcularResumenPedido(catalogo, carrito, entrega, codigoCupon);
  const articulos = carrito.map((item) => {
    const prod = mapaProductos.get(item.sku)!;
    return {
      sku: prod.sku,
      nombre: prod.nombre,
      cantidad: item.cantidad,
      subtotal: prod.precioMxn * item.cantidad,
    };
  });

  const cantidadesPorSku = new Map(carrito.map((c) => [c.sku, c.cantidad]));
  const catalogoActualizado = catalogo.map((p) => ({
    ...p,
    inventario: p.inventario - (cantidadesPorSku.get(p.sku) ?? 0),
  }));

  const folio = `PED-EJEMPLO-${String(consecutivo).padStart(3, '0')}`;
  return {
    exito: true,
    catalogoActualizado,
    pedido: {
      folio,
      articulos,
      resumen,
      entrega,
    },
    mensaje: `Pedido simulado ${folio} registrado sin cobros reales. El inventario se actualizó.`,
  };
}

export function formatearPesos(monto: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
  }).format(monto);
}
