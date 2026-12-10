import { useId, useMemo, useState } from 'react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import {
  EJEMPLOS_EXPRESIONES,
  analizarExpresion,
  disponerArbolSvg,
} from './logica';

export default function AnalizadorExpresiones() {
  const idTitulo = useId();
  const idEntrada = useId();
  const reducirMovimiento = usarReducirMovimiento();

  const [entrada, setEntrada] = useState('3 + 4 * 2');

  const analisis = useMemo(() => analizarExpresion(entrada), [entrada]);
  const disposicion = useMemo(
    () => (analisis.ast ? disponerArbolSvg(analisis.ast) : null),
    [analisis.ast],
  );

  return (
    <section
      aria-labelledby={idTitulo}
      className="my-6 rounded-lg border border-borde bg-superficie p-5 text-texto"
    >
      <header className="mb-4 border-b border-borde pb-3">
        <p className="text-xs font-medium text-secundario">
          Analizador léxico y sintáctico · FP34
        </p>
        <h3 id={idTitulo} className="mt-1 text-lg font-semibold text-texto">
          De texto a tokens y árbol de sintaxis (AST)
        </h3>
      </header>

      <div className="space-y-3">
        <div>
          <label htmlFor={idEntrada} className="block text-sm font-medium text-texto">
            Expresión aritmética (<code className="font-mono">+ − * / ( )</code>)
          </label>
          <input
            id={idEntrada}
            type="text"
            value={entrada}
            onChange={(e) => setEntrada(e.target.value)}
            placeholder="Ej. (3 + 4) * 2"
            className="mt-1 min-h-toque w-full rounded-md border border-borde-fuerte bg-superficie-alt px-3 py-2 font-mono text-base text-texto"
          />
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Ejemplos rápidos">
          {EJEMPLOS_EXPRESIONES.map((ej) => (
            <button
              key={ej.expresion}
              type="button"
              onClick={() => setEntrada(ej.expresion)}
              className={[
                'min-h-toque rounded-md border px-3 py-1 text-xs font-medium',
                reducirMovimiento ? '' : 'transition-colors',
                entrada === ej.expresion
                  ? 'border-acento bg-acento-suave text-texto'
                  : 'border-borde bg-superficie-alt text-secundario hover:border-borde-fuerte',
              ].join(' ')}
            >
              {ej.etiqueta}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <div className="rounded-md border border-borde bg-superficie-alt p-3">
          <h4 className="text-xs font-semibold text-secundario">
            Fase 1 · Análisis léxico (tokens)
          </h4>
          {analisis.tokens.length === 0 ? (
            <p className="mt-2 text-xs text-secundario">Sin tokens.</p>
          ) : (
            <ol className="mt-2 flex flex-wrap gap-2">
              {analisis.tokens.map((tok, idx) => (
                <li
                  key={`${tok.posicion}-${idx}`}
                  className="flex items-center gap-1.5 rounded-sm border border-borde bg-superficie px-2 py-1 font-mono text-xs"
                >
                  <span className="font-semibold text-acento">{tok.tipo}</span>
                  <span className="text-texto">{tok.lexema}</span>
                  <span className="text-texto-tenue">@{tok.posicion}</span>
                </li>
              ))}
            </ol>
          )}
        </div>

        {analisis.error && (
          <div
            role="alert"
            className="rounded-md border border-error bg-error-suave p-3 text-sm text-texto"
          >
            <strong className="font-semibold">
              Error en fase {analisis.faseError ?? 'de análisis'}:
            </strong>{' '}
            {analisis.error}
          </div>
        )}

        {disposicion && (
          <div className="rounded-md border border-borde bg-superficie-alt p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-semibold text-secundario">
                Fase 2 · Árbol de sintaxis abstracta (AST)
              </h4>
              <div className="flex flex-wrap gap-3 font-mono text-xs tabular-nums">
                <span className="text-secundario">
                  Postfija: <strong className="text-texto">{analisis.notacionPolacaInversa}</strong>
                </span>
                {analisis.resultado !== null && (
                  <span className="rounded-sm bg-exito-suave px-2 py-0.5 font-semibold text-exito">
                    Resultado = {analisis.resultado}
                  </span>
                )}
              </div>
            </div>

            <div
              tabIndex={0}
              role="region"
              aria-label="Diagrama del árbol de sintaxis abstracta"
              className="mt-3 overflow-x-auto rounded-sm border border-borde bg-superficie p-2"
            >
              <svg
                viewBox={`0 0 ${disposicion.ancho} ${disposicion.alto}`}
                role="img"
                aria-label={`Árbol de sintaxis de la expresión ${entrada}, notación postfija ${analisis.notacionPolacaInversa}`}
                className="mx-auto h-auto max-w-full"
              >
                {disposicion.aristas.map((arista) => (
                  <line
                    key={arista.id}
                    x1={arista.x1}
                    y1={arista.y1}
                    x2={arista.x2}
                    y2={arista.y2}
                    className="stroke-borde-fuerte"
                    strokeWidth="1.5"
                  />
                ))}
                {disposicion.nodos.map((nodo) => (
                  <g key={nodo.id}>
                    <circle
                      cx={nodo.x}
                      cy={nodo.y}
                      r="18"
                      className={
                        nodo.esOperador
                          ? 'fill-acento-suave stroke-acento'
                          : 'fill-superficie-alt stroke-borde-fuerte'
                      }
                      strokeWidth="1.5"
                    />
                    <text
                      x={nodo.x}
                      y={nodo.y + 4}
                      textAnchor="middle"
                      className="fill-texto font-mono text-xs font-semibold"
                    >
                      {nodo.etiqueta}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </div>
        )}
      </div>

      <p aria-live="polite" className="mt-3 text-xs text-texto-tenue">
        {analisis.error
          ? `Análisis detenido en fase ${analisis.faseError}.`
          : `Expresión válida con ${analisis.tokens.length - 1} tokens y resultado ${analisis.resultado}.`}
      </p>
    </section>
  );
}
