import { useId, useState } from 'react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import {
  CATALOGO_INICIAL,
  UMBRAL_ENVIO_GRATIS_MXN,
  agregarAlCarrito,
  calcularResumenPedido,
  cambiarCantidad,
  confirmarPedidoSimulado,
  formatearPesos,
  type ArticuloCarrito,
  type PedidoSimulado,
  type ProductoTienda,
  type TipoEntrega,
} from './logica';

export default function CarritoTienda() {
  const idTitulo = useId();
  const idCupon = useId();
  const reducirMovimiento = usarReducirMovimiento();

  const [catalogo, setCatalogo] = useState<ProductoTienda[]>(() =>
    CATALOGO_INICIAL.map((p) => ({ ...p })),
  );
  const [carrito, setCarrito] = useState<ArticuloCarrito[]>([]);
  const [entrega, setEntrega] = useState<TipoEntrega>('recoger');
  const [cupon, setCupon] = useState('');
  const [consecutivo, setConsecutivo] = useState(1);
  const [ultimoPedido, setUltimoPedido] = useState<PedidoSimulado | null>(null);
  const [mensaje, setMensaje] = useState(
    'Agrega productos ficticios al carrito para ver el control de inventario y el cálculo de totales.',
  );

  const resumen = calcularResumenPedido(catalogo, carrito, entrega, cupon);
  const mapaCatalogo = new Map(catalogo.map((p) => [p.sku, p]));

  const reiniciar = () => {
    setCatalogo(CATALOGO_INICIAL.map((p) => ({ ...p })));
    setCarrito([]);
    setEntrega('recoger');
    setCupon('');
    setUltimoPedido(null);
    setMensaje('Tienda ficticia reiniciada con inventario completo.');
  };

  return (
    <section
      aria-labelledby={idTitulo}
      className="my-6 rounded-lg border border-borde bg-superficie p-5 text-texto"
    >
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-borde pb-3">
        <div>
          <p className="text-xs font-medium text-secundario">
            Simulador de tienda ficticia · FI39 (sin pagos reales)
          </p>
          <h3 id={idTitulo} className="mt-1 text-lg font-semibold text-texto">
            Cooperativa Artesanal de ejemplo A · Carrito e inventario
          </h3>
        </div>
        <button
          type="button"
          onClick={reiniciar}
          className={[
            'min-h-toque rounded-md border border-borde bg-superficie-alt px-3 py-1.5 text-sm font-medium text-texto hover:border-borde-fuerte',
            reducirMovimiento ? '' : 'transition-colors',
          ].join(' ')}
        >
          Reiniciar tienda
        </button>
      </header>

      <div className="mb-4 rounded-md border border-aviso bg-aviso-suave p-3 text-xs text-texto">
        Entorno didáctico de prueba: todos los productos, folios y montos son ficticios. No solicita ni procesa tarjetas ni pagos reales.
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div>
          <h4 className="mb-2 text-sm font-semibold text-texto">Catálogo e inventario</h4>
          <ul className="space-y-2.5">
            {catalogo.map((prod) => {
              const enCarrito = carrito.find((c) => c.sku === prod.sku)?.cantidad ?? 0;
              const agotado = prod.inventario <= 0 || enCarrito >= prod.inventario;
              return (
                <li
                  key={prod.sku}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-borde bg-superficie-alt p-3"
                >
                  <div>
                    <p className="text-sm font-medium text-texto">{prod.nombre}</p>
                    <p className="text-xs text-secundario tabular-nums">
                      <span className="font-mono">{prod.sku}</span> · {prod.categoria} ·{' '}
                      {formatearPesos(prod.precioMxn)} · Inventario:{' '}
                      <span className="font-semibold text-texto">{prod.inventario}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={agotado}
                    onClick={() => {
                      const res = agregarAlCarrito(catalogo, carrito, prod.sku);
                      setCarrito(res.carrito);
                      setMensaje(res.mensaje);
                    }}
                    className={[
                      'min-h-toque rounded-md px-3 py-1.5 text-sm font-medium',
                      reducirMovimiento ? '' : 'transition-colors',
                      agotado
                        ? 'cursor-not-allowed border border-borde bg-superficie text-texto-tenue'
                        : 'bg-acento text-sobre-acento hover:bg-acento-hover',
                    ].join(' ')}
                  >
                    {prod.inventario <= 0 ? 'Agotado' : enCarrito >= prod.inventario ? 'Máximo' : 'Agregar'}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="flex flex-col rounded-md border border-borde bg-superficie-alt p-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-texto">Carrito y totales</h4>
            <span className="font-mono text-xs text-secundario tabular-nums">
              {resumen.totalArticulos} {resumen.totalArticulos === 1 ? 'artículo' : 'artículos'}
            </span>
          </div>

          {carrito.length === 0 ? (
            <p className="mt-3 text-sm text-secundario">
              Tu carrito está vacío. Elige un producto del catálogo para comenzar.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {carrito.map((item) => {
                const prod = mapaCatalogo.get(item.sku);
                if (!prod) return null;
                return (
                  <li
                    key={item.sku}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-sm border border-borde bg-superficie p-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-texto">{prod.nombre}</p>
                      <p className="font-mono text-xs text-secundario tabular-nums">
                        {item.cantidad} × {formatearPesos(prod.precioMxn)} ={' '}
                        {formatearPesos(item.cantidad * prod.precioMxn)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label={`Quitar una unidad de ${prod.nombre}`}
                        onClick={() => {
                          const res = cambiarCantidad(catalogo, carrito, item.sku, -1);
                          setCarrito(res.carrito);
                          setMensaje(res.mensaje);
                        }}
                        className="min-h-toque min-w-toque rounded-sm border border-borde bg-superficie-alt font-mono text-sm font-semibold text-texto hover:border-borde-fuerte"
                      >
                        −
                      </button>
                      <span className="w-7 text-center font-mono text-sm tabular-nums">
                        {item.cantidad}
                      </span>
                      <button
                        type="button"
                        aria-label={`Agregar una unidad de ${prod.nombre}`}
                        onClick={() => {
                          const res = cambiarCantidad(catalogo, carrito, item.sku, 1);
                          setCarrito(res.carrito);
                          setMensaje(res.mensaje);
                        }}
                        className="min-h-toque min-w-toque rounded-sm border border-borde bg-superficie-alt font-mono text-sm font-semibold text-texto hover:border-borde-fuerte"
                      >
                        +
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <fieldset className="mt-4 border-t border-borde pt-3">
            <legend className="text-xs font-semibold text-secundario">Entrega</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={entrega === 'recoger'}
                onClick={() => setEntrega('recoger')}
                className={[
                  'min-h-toque rounded-md border px-3 py-1.5 text-xs font-medium',
                  entrega === 'recoger'
                    ? 'border-acento bg-acento-suave text-texto'
                    : 'border-borde bg-superficie text-secundario',
                ].join(' ')}
              >
                Recoger en punto ($0)
              </button>
              <button
                type="button"
                aria-pressed={entrega === 'envio'}
                onClick={() => setEntrega('envio')}
                className={[
                  'min-h-toque rounded-md border px-3 py-1.5 text-xs font-medium',
                  entrega === 'envio'
                    ? 'border-acento bg-acento-suave text-texto'
                    : 'border-borde bg-superficie text-secundario',
                ].join(' ')}
              >
                Envío local ($85, gratis desde ${UMBRAL_ENVIO_GRATIS_MXN})
              </button>
            </div>
          </fieldset>

          <div className="mt-3">
            <label htmlFor={idCupon} className="block text-xs font-medium text-secundario">
              Cupón ficticio (prueba <code className="font-mono">SOCIAL10</code> o{' '}
              <code className="font-mono">PRUEBA15</code>)
            </label>
            <input
              id={idCupon}
              type="text"
              value={cupon}
              onChange={(e) => setCupon(e.target.value)}
              placeholder="Ej. SOCIAL10"
              className="mt-1 min-h-toque w-full rounded-md border border-borde-fuerte bg-superficie px-3 py-1.5 font-mono text-sm text-texto"
            />
          </div>

          <dl className="mt-4 space-y-1 border-t border-borde pt-3 text-sm tabular-nums">
            <div className="flex justify-between">
              <dt className="text-secundario">Subtotal</dt>
              <dd className="font-mono">{formatearPesos(resumen.subtotal)}</dd>
            </div>
            {resumen.descuento > 0 && (
              <div className="flex justify-between text-exito">
                <dt>Descuento ({resumen.cuponAplicado})</dt>
                <dd className="font-mono">−{formatearPesos(resumen.descuento)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-secundario">IVA (16 %)</dt>
              <dd className="font-mono">{formatearPesos(resumen.iva)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-secundario">Envío</dt>
              <dd className="font-mono">{formatearPesos(resumen.envio)}</dd>
            </div>
            <div className="flex justify-between border-t border-borde pt-2 text-base font-semibold">
              <dt>Total simulado</dt>
              <dd className="font-mono text-acento">{formatearPesos(resumen.total)}</dd>
            </div>
          </dl>

          <button
            type="button"
            disabled={carrito.length === 0}
            onClick={() => {
              const res = confirmarPedidoSimulado(
                catalogo,
                carrito,
                entrega,
                cupon,
                consecutivo,
              );
              setMensaje(res.mensaje);
              if (res.exito && res.pedido) {
                setCatalogo(res.catalogoActualizado);
                setUltimoPedido(res.pedido);
                setCarrito([]);
                setConsecutivo((n) => n + 1);
              }
            }}
            className={[
              'mt-4 min-h-toque w-full rounded-md px-4 py-2 text-sm font-semibold',
              carrito.length === 0
                ? 'cursor-not-allowed border border-borde bg-superficie text-texto-tenue'
                : 'bg-acento text-sobre-acento hover:bg-acento-hover',
            ].join(' ')}
          >
            Confirmar pedido simulado (sin cobro)
          </button>
        </div>
      </div>

      {ultimoPedido && (
        <div className="mt-4 rounded-md border border-exito bg-exito-suave p-3 text-sm text-texto">
          <p className="font-semibold">
            Comprobante de simulación · <span className="font-mono">{ultimoPedido.folio}</span>
          </p>
          <p className="mt-1 text-xs text-secundario">
            Total registrado: {formatearPesos(ultimoPedido.resumen.total)} · Entrega:{' '}
            {ultimoPedido.entrega === 'recoger' ? 'Recoger en punto' : 'Envío local'}.
          </p>
        </div>
      )}

      <p
        aria-live="polite"
        className="mt-4 rounded-md border border-borde bg-superficie-alt p-3 text-sm text-texto"
      >
        {mensaje}
      </p>
    </section>
  );
}
