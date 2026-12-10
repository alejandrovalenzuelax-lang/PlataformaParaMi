import { useId, useState } from 'react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import {
  BLOQUES_LEAN_CANVAS,
  PLANTILLAS_CANVAS,
  calcularPuntoEquilibrio,
  contarBloquesCompletos,
  formatearMonedaMxn,
  type ClaveBloqueCanvas,
  type DatosCanvas,
  type ParametrosEquilibrio,
} from './logica';

const PLANTILLA_INICIAL = PLANTILLAS_CANVAS[0];

export default function LeanCanvas() {
  const idTitulo = useId();
  const idPlantilla = useId();
  const idFijos = useId();
  const idVariable = useId();
  const idPrecio = useId();
  const idMeta = useId();
  const reducirMovimiento = usarReducirMovimiento();

  const [plantillaId, setPlantillaId] = useState(PLANTILLA_INICIAL.id);
  const [canvas, setCanvas] = useState<DatosCanvas>({ ...PLANTILLA_INICIAL.canvas });
  const [finanzas, setFinanzas] = useState<ParametrosEquilibrio>({
    ...PLANTILLA_INICIAL.finanzas,
  });

  const resultado = calcularPuntoEquilibrio(finanzas);
  const completos = contarBloquesCompletos(canvas);

  const cargarPlantilla = (id: string) => {
    const encontrada = PLANTILLAS_CANVAS.find((p) => p.id === id);
    if (!encontrada) return;
    setPlantillaId(encontrada.id);
    setCanvas({ ...encontrada.canvas });
    setFinanzas({ ...encontrada.finanzas });
  };

  const actualizarBloque = (clave: ClaveBloqueCanvas, valor: string) => {
    setCanvas((prev) => ({ ...prev, [clave]: valor }));
  };

  const actualizarNumero = (clave: keyof ParametrosEquilibrio, valorTexto: string) => {
    const numero = Number(valorTexto);
    setFinanzas((prev) => ({
      ...prev,
      [clave]: Number.isFinite(numero) && numero >= 0 ? numero : 0,
    }));
  };

  const maxUnidadesGrafica = Math.max(
    10,
    finanzas.unidadesMetaMes + 2,
    resultado.unidadesEquilibrioEnteras ? resultado.unidadesEquilibrioEnteras * 2 : 10,
  );
  const maxMontoGrafica = Math.max(
    1000,
    maxUnidadesGrafica * finanzas.precioVentaUnitario,
    finanzas.costosFijosMensuales + maxUnidadesGrafica * finanzas.costoVariableUnitario,
  );

  const xA = (u: number) => 44 + (u / maxUnidadesGrafica) * 280;
  const yA = (m: number) => 144 - (m / maxMontoGrafica) * 120;

  return (
    <section
      aria-labelledby={idTitulo}
      className="my-6 rounded-lg border border-borde bg-superficie p-5 text-texto"
    >
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-borde pb-3">
        <div>
          <p className="text-xs font-medium text-secundario">
            Constructor interactivo · FA07
          </p>
          <h3 id={idTitulo} className="mt-1 text-lg font-semibold text-texto">
            Lean Canvas y punto de equilibrio
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor={idPlantilla} className="text-xs font-medium text-secundario">
            Caso base
          </label>
          <select
            id={idPlantilla}
            value={plantillaId}
            onChange={(e) => cargarPlantilla(e.target.value)}
            className="min-h-toque rounded-md border border-borde-fuerte bg-superficie-alt px-3 py-1.5 text-sm text-texto"
          >
            {PLANTILLAS_CANVAS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => cargarPlantilla(plantillaId)}
            className={[
              'min-h-toque rounded-md border border-borde bg-superficie-alt px-3 py-1.5 text-sm font-medium text-texto hover:border-borde-fuerte',
              reducirMovimiento ? '' : 'transition-colors',
            ].join(' ')}
          >
            Reiniciar
          </button>
        </div>
      </header>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm text-secundario">
        <p>Edita los 9 bloques de tu hipótesis y ajusta las cifras para comprobar si cierra.</p>
        <span className="rounded-sm bg-superficie-alt px-2 py-0.5 font-mono text-xs text-texto tabular-nums">
          {completos}/9 bloques llenos
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {BLOQUES_LEAN_CANVAS.map((bloque) => {
          const idCampo = `${idTitulo}-${bloque.clave}`;
          return (
            <div
              key={bloque.clave}
              className="flex flex-col rounded-md border border-borde bg-superficie-alt p-3"
            >
              <label htmlFor={idCampo} className="text-sm font-semibold text-texto">
                {bloque.titulo}
              </label>
              <p className="mt-0.5 text-xs text-secundario">{bloque.ayuda}</p>
              <textarea
                id={idCampo}
                rows={3}
                value={canvas[bloque.clave]}
                onChange={(e) => actualizarBloque(bloque.clave, e.target.value)}
                className="mt-2 w-full flex-1 rounded-sm border border-borde bg-superficie p-2 text-sm text-texto"
              />
            </div>
          );
        })}
      </div>

      <div className="mt-6 rounded-md border border-borde bg-superficie-alt p-4">
        <h4 className="text-base font-semibold text-texto">
          Calculadora de punto de equilibrio (mensual, MXN)
        </h4>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor={idFijos} className="block text-xs font-medium text-secundario">
              Costos fijos / mes (MXN)
            </label>
            <input
              id={idFijos}
              type="number"
              min={0}
              step={100}
              value={finanzas.costosFijosMensuales}
              onChange={(e) => actualizarNumero('costosFijosMensuales', e.target.value)}
              className="mt-1 min-h-toque w-full rounded-md border border-borde-fuerte bg-superficie px-3 py-1.5 font-mono text-sm text-texto tabular-nums"
            />
          </div>
          <div>
            <label htmlFor={idVariable} className="block text-xs font-medium text-secundario">
              Costo variable / unidad (MXN)
            </label>
            <input
              id={idVariable}
              type="number"
              min={0}
              step={50}
              value={finanzas.costoVariableUnitario}
              onChange={(e) => actualizarNumero('costoVariableUnitario', e.target.value)}
              className="mt-1 min-h-toque w-full rounded-md border border-borde-fuerte bg-superficie px-3 py-1.5 font-mono text-sm text-texto tabular-nums"
            />
          </div>
          <div>
            <label htmlFor={idPrecio} className="block text-xs font-medium text-secundario">
              Precio de venta / unidad (MXN)
            </label>
            <input
              id={idPrecio}
              type="number"
              min={0}
              step={50}
              value={finanzas.precioVentaUnitario}
              onChange={(e) => actualizarNumero('precioVentaUnitario', e.target.value)}
              className="mt-1 min-h-toque w-full rounded-md border border-borde-fuerte bg-superficie px-3 py-1.5 font-mono text-sm text-texto tabular-nums"
            />
          </div>
          <div>
            <label htmlFor={idMeta} className="block text-xs font-medium text-secundario">
              Meta de ventas / mes (unidades)
            </label>
            <input
              id={idMeta}
              type="number"
              min={0}
              step={1}
              value={finanzas.unidadesMetaMes}
              onChange={(e) => actualizarNumero('unidadesMetaMes', e.target.value)}
              className="mt-1 min-h-toque w-full rounded-md border border-borde-fuerte bg-superficie px-3 py-1.5 font-mono text-sm text-texto tabular-nums"
            />
          </div>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-md border border-borde bg-superficie p-3">
            <p className="text-xs text-secundario">Margen por unidad</p>
            <p className="mt-1 font-mono text-base font-semibold text-texto tabular-nums">
              {formatearMonedaMxn(resultado.margenContribucion)}
            </p>
          </div>
          <div className="rounded-md border border-borde bg-superficie p-3">
            <p className="text-xs text-secundario">Punto de equilibrio</p>
            <p className="mt-1 font-mono text-base font-semibold text-acento tabular-nums">
              {resultado.unidadesEquilibrioEnteras !== null
                ? `${resultado.unidadesEquilibrioEnteras} u/mes`
                : 'No alcanzable'}
            </p>
          </div>
          <div className="rounded-md border border-borde bg-superficie p-3">
            <p className="text-xs text-secundario">Ingreso en equilibrio</p>
            <p className="mt-1 font-mono text-base font-semibold text-texto tabular-nums">
              {resultado.ingresoEquilibrio !== null
                ? formatearMonedaMxn(resultado.ingresoEquilibrio)
                : '—'}
            </p>
          </div>
          <div
            className={[
              'rounded-md border p-3',
              resultado.estadoMeta === 'ganancia'
                ? 'border-exito bg-exito-suave'
                : resultado.estadoMeta === 'equilibrio'
                  ? 'border-info bg-info-suave'
                  : 'border-error bg-error-suave',
            ].join(' ')}
          >
            <p className="text-xs text-secundario">Utilidad con tu meta</p>
            <p className="mt-1 font-mono text-base font-semibold text-texto tabular-nums">
              {formatearMonedaMxn(resultado.utilidadEnMeta)}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-md border border-borde bg-superficie p-3">
          <svg
            viewBox="0 0 350 172"
            role="img"
            aria-label="Gráfica comparativa de ingresos totales contra costos totales"
            className="h-auto w-full max-w-xl"
          >
            <line x1="44" y1="24" x2="44" y2="144" className="stroke-borde-fuerte" strokeWidth="1" />
            <line x1="44" y1="144" x2="324" y2="144" className="stroke-borde-fuerte" strokeWidth="1" />

            <line
              x1={xA(0)}
              y1={yA(finanzas.costosFijosMensuales)}
              x2={xA(maxUnidadesGrafica)}
              y2={yA(
                finanzas.costosFijosMensuales +
                  maxUnidadesGrafica * finanzas.costoVariableUnitario,
              )}
              className="stroke-error"
              strokeWidth="2.2"
              strokeDasharray="5 3"
            />

            <line
              x1={xA(0)}
              y1={yA(0)}
              x2={xA(maxUnidadesGrafica)}
              y2={yA(maxUnidadesGrafica * finanzas.precioVentaUnitario)}
              className="stroke-acento"
              strokeWidth="2.4"
            />

            {resultado.viable &&
              resultado.unidadesEquilibrioExactas !== null &&
              resultado.unidadesEquilibrioExactas <= maxUnidadesGrafica && (
                <circle
                  cx={xA(resultado.unidadesEquilibrioExactas)}
                  cy={yA(resultado.unidadesEquilibrioExactas * finanzas.precioVentaUnitario)}
                  r="5"
                  className="fill-exito stroke-superficie"
                  strokeWidth="2"
                />
              )}

            <text x="44" y="162" className="fill-secundario text-[10px]">
              0 u
            </text>
            <text x="292" y="162" className="fill-secundario text-[10px]">
              {maxUnidadesGrafica} u
            </text>
            <text x="50" y="16" className="fill-acento text-[10px] font-medium">
              ― Ingresos
            </text>
            <text x="122" y="16" className="fill-error text-[10px] font-medium">
              --- Costos totales
            </text>
            <text x="228" y="16" className="fill-exito text-[10px] font-medium">
              ● Equilibrio
            </text>
          </svg>
        </div>

        <p aria-live="polite" className="mt-3 text-sm text-texto">
          {resultado.mensaje}
        </p>
      </div>
    </section>
  );
}
