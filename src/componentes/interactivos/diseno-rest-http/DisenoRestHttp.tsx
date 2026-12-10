import { useState } from 'react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import { ESCENARIOS_REST, evaluarCodigoHttp } from './logica';

export default function DisenoRestHttp() {
  const reducirMovimiento = usarReducirMovimiento();
  const [escenarioId, setEscenarioId] = useState(ESCENARIOS_REST[0].id);
  const [codigoElegido, setCodigoElegido] = useState<number | null>(null);

  const escenario = ESCENARIOS_REST.find((e) => e.id === escenarioId) ?? ESCENARIOS_REST[0];
  const evaluacion = codigoElegido !== null ? evaluarCodigoHttp(escenario.id, codigoElegido) : null;
  const claseTransicion = reducirMovimiento ? '' : 'transition-colors duration-150';

  return (
    <section
      aria-label="Simulador de rutas REST y códigos de estado HTTP"
      className="my-6 rounded-xl border border-borde bg-superficie p-4 sm:p-5"
    >
      <h3 className="text-lg font-semibold text-texto">Rutas REST y códigos de estado HTTP</h3>
      <p className="mt-1 text-sm text-secundario">
        Selecciona un escenario real de backend y elige el código HTTP más adecuado antes de ver la respuesta del servidor.
      </p>

      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Escenarios de API">
        {ESCENARIOS_REST.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={item.id === escenario.id}
            onClick={() => {
              setEscenarioId(item.id);
              setCodigoElegido(null);
            }}
            className={`min-h-toque rounded-control border px-3 text-left text-xs font-medium ${claseTransicion} ${
              item.id === escenario.id
                ? 'border-acento bg-acento-suave text-acento'
                : 'border-borde bg-fondo text-texto hover:bg-superficie-alt'
            }`}
          >
            <span className="font-mono font-semibold">{item.metodo}</span> {item.titulo}
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-control border border-borde bg-fondo p-4">
        <p className="font-mono text-sm font-semibold text-acento">
          {escenario.metodo} {escenario.ruta}
        </p>
        <p className="mt-1 text-sm text-texto">{escenario.descripcion}</p>

        <p className="mt-4 text-xs font-medium uppercase tracking-wide text-secundario">
          ¿Qué código de estado HTTP debe responder el servidor?
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {escenario.opcionesCodigo.map((codigo) => (
            <button
              key={codigo}
              type="button"
              aria-pressed={codigoElegido === codigo}
              onClick={() => setCodigoElegido(codigo)}
              className={`min-h-toque min-w-[4.5rem] rounded-control border px-3 font-mono text-sm font-semibold ${claseTransicion} ${
                codigoElegido === codigo
                  ? 'border-acento bg-acento-suave text-acento'
                  : 'border-borde bg-superficie text-texto hover:bg-superficie-alt'
              }`}
            >
              {codigo}
            </button>
          ))}
        </div>
      </div>

      {evaluacion && (
        <div
          aria-live="polite"
          className={`mt-4 rounded-control border p-4 ${
            evaluacion.correcto
              ? 'border-acento bg-acento-suave'
              : 'border-aviso bg-aviso-suave'
          }`}
        >
          <p className="text-sm font-semibold text-texto">
            {evaluacion.correcto
              ? `Correcto: ${escenario.codigoCorrecto} ${escenario.textoEstado}`
              : `Mejor respuesta: ${escenario.codigoCorrecto} ${escenario.textoEstado} (elegiste ${codigoElegido})`}
          </p>
          <p className="mt-1 text-sm text-texto">{escenario.explicacion}</p>
          <pre className="mt-3 overflow-x-auto rounded-control border border-borde bg-fondo p-3 font-mono text-xs text-texto">
            {`HTTP/1.1 ${escenario.codigoCorrecto} ${escenario.textoEstado}\n${escenario.cabeceraClave}\n\n${escenario.cuerpoEjemplo}`}
          </pre>
        </div>
      )}
    </section>
  );
}
