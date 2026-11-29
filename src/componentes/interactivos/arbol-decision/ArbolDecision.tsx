import { useState } from 'react';
import {
  DATOS_ARBOL,
  entrenarArbol,
  obtenerHojas,
  predecirArbol,
} from './logica';

export function ArbolDecision() {
  const [profundidad, setProfundidad] = useState(2);

  const raiz = entrenarArbol(DATOS_ARBOL, profundidad);
  const hojas = obtenerHojas(raiz);

  const aciertos = DATOS_ARBOL.filter((p) => predecirArbol(raiz, p.x, p.y) === p.clase).length;
  const exactitud = Math.round((aciertos / DATOS_ARBOL.length) * 100);

  const aSvgX = (x: number) => (x / 10) * 320;
  const aSvgY = (y: number) => (1 - y / 10) * 240;

  return (
    <section
      aria-label="Árbol de decisión interactivo"
      className="rounded-xl border border-borde bg-superficie p-4 sm:p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-borde pb-3">
        <div>
          <h3 className="text-lg font-semibold text-texto">Árbol de decisión (cortes Gini)</h3>
          <p className="text-sm text-secundario">
            Cambia la profundidad máxima y observa cómo el árbol divide el espacio en rectángulos puros.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Profundidad máxima del árbol">
          {[0, 1, 2, 3].map((p) => (
            <button
              key={p}
              type="button"
              aria-pressed={profundidad === p}
              onClick={() => setProfundidad(p)}
              className={`min-h-toque rounded-control border px-3 font-mono text-xs font-semibold ${
                profundidad === p
                  ? 'border-acento bg-seleccion text-acento'
                  : 'border-borde bg-fondo text-secundario'
              }`}
            >
              Prof. {p}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr] lg:items-start">
        <div className="rounded-lg border border-borde bg-fondo p-2">
          <svg
            viewBox="0 0 320 240"
            className="h-auto w-full"
            role="img"
            aria-label={`Regiones del árbol de decisión con profundidad ${profundidad}. Exactitud: ${exactitud}%`}
          >
            {/* Regiones de las hojas */}
            {hojas.map((hoja) => {
              const x = aSvgX(hoja.caja.xMin);
              const y = aSvgY(hoja.caja.yMax);
              const w = aSvgX(hoja.caja.xMax) - x;
              const h = aSvgY(hoja.caja.yMin) - y;
              return (
                <g key={hoja.id}>
                  <rect
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    fill={hoja.prediccion === 'A' ? 'var(--color-seleccion)' : 'var(--color-aviso-suave, #fef3e2)'}
                    stroke="var(--color-borde)"
                    strokeWidth="1.5"
                  />
                  <text
                    x={x + 6}
                    y={y + 15}
                    className="fill-current font-mono text-[10px] font-semibold text-secundario"
                  >
                    {hoja.prediccion} (Gini {hoja.gini.toFixed(2)})
                  </text>
                </g>
              );
            })}

            {/* Puntos: círculo = A, cuadrado = B */}
            {DATOS_ARBOL.map((p, idx) =>
              p.clase === 'A' ? (
                <circle
                  key={idx}
                  cx={aSvgX(p.x)}
                  cy={aSvgY(p.y)}
                  r="6"
                  fill="var(--color-acento)"
                  stroke="var(--color-superficie)"
                  strokeWidth="1.5"
                />
              ) : (
                <rect
                  key={idx}
                  x={aSvgX(p.x) - 5.5}
                  y={aSvgY(p.y) - 5.5}
                  width="11"
                  height="11"
                  rx="2"
                  fill="var(--color-aviso, #9a4a06)"
                  stroke="var(--color-superficie)"
                  strokeWidth="1.5"
                />
              ),
            )}
          </svg>
        </div>

        {/* Resumen de regiones */}
        <div aria-live="polite" className="space-y-3">
          <div className="rounded-lg border border-borde bg-fondo p-3 font-mono text-xs">
            <div className="flex justify-between">
              <span className="font-sans text-secundario">Regiones (hojas):</span>
              <strong className="text-texto">{hojas.length}</strong>
            </div>
            <div className="mt-1 flex justify-between">
              <span className="font-sans text-secundario">Exactitud en entrenamiento:</span>
              <strong className="text-texto">
                {aciertos}/{DATOS_ARBOL.length} ({exactitud}%)
              </strong>
            </div>
          </div>

          <ul className="space-y-1.5 text-xs">
            {hojas.map((hoja, i) => (
              <li key={hoja.id} className="rounded-control border border-borde bg-fondo px-3 py-2">
                <div className="flex items-center justify-between font-mono">
                  <span className="font-semibold text-texto">Hoja {i + 1} → Clase {hoja.prediccion}</span>
                  <span className="text-secundario">Gini: {hoja.gini.toFixed(2)}</span>
                </div>
                <div className="mt-0.5 text-secundario">
                  A: {hoja.conteoA} · B: {hoja.conteoB}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
