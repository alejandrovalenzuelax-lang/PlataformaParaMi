import { describe, expect, it } from 'vitest';
import {
  CATALOGO_INICIAL,
  COSTO_ENVIO_LOCAL_MXN,
  agregarAlCarrito,
  calcularResumenPedido,
  cambiarCantidad,
  confirmarPedidoSimulado,
} from './logica';

describe('carrito-tienda logica', () => {
  it('agrega productos respetando el tope de inventario', () => {
    let carrito = agregarAlCarrito(CATALOGO_INICIAL, [], 'EJ-TAZ-04').carrito;
    carrito = agregarAlCarrito(CATALOGO_INICIAL, carrito, 'EJ-TAZ-04').carrito;
    carrito = agregarAlCarrito(CATALOGO_INICIAL, carrito, 'EJ-TAZ-04').carrito;
    const intentoExtra = agregarAlCarrito(CATALOGO_INICIAL, carrito, 'EJ-TAZ-04');

    expect(intentoExtra.carrito[0].cantidad).toBe(3);
    expect(intentoExtra.mensaje).toContain('Límite de inventario');
  });

  it('elimina el artículo cuando la cantidad baja a cero', () => {
    const { carrito } = agregarAlCarrito(CATALOGO_INICIAL, [], 'EJ-BOL-01');
    const resultado = cambiarCantidad(CATALOGO_INICIAL, carrito, 'EJ-BOL-01', -1);

    expect(resultado.carrito).toHaveLength(0);
  });

  it('calcula subtotal, cupón SOCIAL10, IVA y envío gratis al pasar umbral', () => {
    const resumenConEnvio = calcularResumenPedido(
      CATALOGO_INICIAL,
      [{ sku: 'EJ-BOL-01', cantidad: 1 }],
      'envio',
      'social10',
    );
    expect(resumenConEnvio.subtotal).toBe(240);
    expect(resumenConEnvio.descuento).toBe(24);
    expect(resumenConEnvio.envio).toBe(COSTO_ENVIO_LOCAL_MXN);
    expect(resumenConEnvio.iva).toBe(34.56);
    expect(resumenConEnvio.total).toBe(335.56);
    expect(resumenConEnvio.cuponAplicado).toBe('SOCIAL10');

    const resumenEnvioGratis = calcularResumenPedido(
      CATALOGO_INICIAL,
      [{ sku: 'EJ-BOL-01', cantidad: 4 }],
      'envio',
      '',
    );
    expect(resumenEnvioGratis.envio).toBe(0);
  });

  it('descuenta inventario al confirmar un pedido simulado', () => {
    const res = confirmarPedidoSimulado(
      CATALOGO_INICIAL,
      [{ sku: 'EJ-TAZ-04', cantidad: 2 }],
      'recoger',
      '',
      1,
    );

    expect(res.exito).toBe(true);
    expect(res.pedido?.folio).toBe('PED-EJEMPLO-001');
    const taza = res.catalogoActualizado.find((p) => p.sku === 'EJ-TAZ-04');
    expect(taza?.inventario).toBe(1);
  });

  it('rechaza confirmar un carrito vacío', () => {
    const res = confirmarPedidoSimulado(CATALOGO_INICIAL, [], 'recoger', '', 1);
    expect(res.exito).toBe(false);
    expect(res.pedido).toBeNull();
  });
});
