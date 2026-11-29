import { useState } from 'react';
import {
  ajustarMinimosCuadrados,
  calcularMse,
  DATOS_REGRESION,
  predecirLineal,
} from './logica';

export function RegresionLineal() {
  const [pendiente, setPendiente] = useState(0.5);
  const [intercepto, setIntercepto] = useState(2.5);

  const mse = calcularMse(DATOS_REGRESION, pendiente, intercepto);
  const optimo = ajustarMinimosCuadrados(DATOS_REGRESION);
  const mseOptimo = calcularMse(DATOS_REGRESION, optimo.pendiente, optimo.intercepto);

  const aSvgX = (x: number) => 20 + (x / 9) * 285;
  const aSvgY = (y: number) => 220 - (y / 10) * 200;

  return (
    <section
      aria-label="Regresión lineal con deslizadores"
      className="rounded-xl border border-borde bg-superficie p-4 sm:p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-borde pb-3">
        <div>
          <h3 className="text-lg font-semibold text-texto">Regresión lineal y error cuadrático (MSE)</h3>
          <p className="text-sm text-secundario">
            Ajusta la pendiente y el intercepto para minimizar las líneas de error verticales.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setPendiente(optimo.pendiente);
            setIntercepto(optimo.intercepto);
          }}
          className="min-h-toque rounded-control border border-acento bg-seleccion px-3 text-xs font-semibold text-acento sm:text-sm"
        >
          Ajuste óptimo
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr] lg:items-start">
        <div className="rounded-lg border border-borde bg-fondo p-2">
          <svg
            viewBox="0 0 320 240"
            className="h-auto w-full"
            role="img"
            aria-label={`Recta y = ${pendiente.toFixed(2)}x + ${intercepto.toFixed(2)}. Error cuadrático medio: ${mse.toFixed(2)}`}
          >
            {/* Ejes */}
            <line x1="20" y1="220" x2="310" y2="220" stroke="var(--color-borde)" strokeWidth="1.2" />
            <line x1="20" y1="15" x2="20" y2="220" stroke="var(--color-borde)" strokeWidth="1.2" />

            {/* Residuales (errores verticales) */}
            {DATOS_REGRESION.map((p) => {
              const yPred = predecirLineal(pendiente, intercepto, p.x);
              return (
                <line
                  key={`err-${p.x}`}
                  x1={aSvgX(p.x)}
                  y1={aSvgY(p.y)}
                  x2={aSvgX(p.x)}
                  y2={aSvgY(yPred)}
                  stroke="var(--color-error, #b91c1c)"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                />
              );
            })}

            {/* Recta de regresión */}
            <line
              x1={aSvgX(0)}
              y1={aSvgY(predecirLineal(pendiente, intercepto, 0))}
              x2={aSvgX(9)}
              y2={aSvgY(predecirLineal(pendiente, intercepto, 9))}
              stroke="var(--color-acento)"
              strokeWidth="2.5"
            />

            {/* Datos observados */}
            {DATOS_REGRESION.map((p) => (
              <circle
                key={`pt-${p.x}`}
                cx={aSvgX(p.x)}
                cy={aSvgY(p.y)}
                r="5"
                fill="var(--color-texto)"
                stroke="var(--color-superficie)"
                strokeWidth="1.5"
              />
            ))}
          </svg>
        </div>

        {/* Deslizadores y métricas */}
        <div className="space-y-4">
          <div className="rounded-lg border border-borde bg-fondo p-3">
            <label className="block text-xs font-medium text-secundario">
              <div className="flex justify-between">
                <span>Pendiente (m)</span>
                <strong className="font-mono text-texto">{pendiente.toFixed(2)}</strong>
              </div>
              <input
                type="range"
                min={-0.5}
                max={2.0}
                step={0.05}
                value={pendiente}
                onChange={(e) => setPendiente(Number(e.target.value))}
                className="mt-2 w-full accent-acento"
              />
            </label>

            <label className="mt-3 block text-xs font-medium text-secundario">
              <div className="flex justify-between">
                <span>Intercepto (b)</span>
                <strong className="font-mono text-texto">{intercepto.toFixed(2)}</strong>
              </div>
              <input
                type="range"
                min={-1.0}
                max={5.0}
                step={0.05}
                value={intercepto}
                onChange={(e) => setIntercepto(Number(e.target.value))}
                className="mt-2 w-full accent-acento"
              />
            </label>
          </div>

          <div aria-live="polite" className="rounded-lg border border-borde bg-fondo p-3 font-mono text-xs">
            <div className="text-sm font-semibold text-acento">
              ŷ = {pendiente.toFixed(2)}x + {intercepto.toFixed(2)}
            </div>
            <div className="mt-2 flex justify-between">
              <span className="font-sans text-secundario">MSE actual:</span>
              <strong className="text-texto">{mse.toFixed(3)}</strong>
            </div>
            <div className="mt-1 flex justify-between">
              <span className="font-sans text-secundario">MSE mínimo posible:</span>
              <strong style={{ color: 'var(--color-exito, #156e3e)' }}>{mseOptimo.toFixed(3)}</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
