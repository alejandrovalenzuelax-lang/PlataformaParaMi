import { useEffect, useState } from 'react';
import { ESCENARIOS_HTTP, obtenerPasosHttp } from './logica';

export function PeticionHttp() {
  const [escenarioId, setEscenarioId] = useState(ESCENARIOS_HTTP[0].id);
  const [pasoIdx, setPasoIdx] = useState(0);
  const [reproduciendo, setReproduciendo] = useState(false);

  const escenario = ESCENARIOS_HTTP.find((e) => e.id === escenarioId) ?? ESCENARIOS_HTTP[0];
  const pasos = obtenerPasosHttp(escenario);
  const pasoActual = pasos[pasoIdx];

  useEffect(() => {
    if (!reproduciendo) return;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setReproduciendo(false);
      return;
    }
    const id = window.setInterval(() => {
      setPasoIdx((actual) => {
        if (actual >= pasos.length - 1) {
          setReproduciendo(false);
          return actual;
        }
        return actual + 1;
      });
    }, 1400);
    return () => window.clearInterval(id);
  }, [reproduciendo, pasos.length]);

  const cambiarEscenario = (id: string) => {
    setReproduciendo(false);
    setEscenarioId(id);
    setPasoIdx(0);
  };

  const posicionPaquete =
    pasoActual.direccion === 'ida'
      ? pasoIdx === 0
        ? '18%'
        : pasoIdx === 1
          ? '46%'
          : '72%'
      : pasoActual.direccion === 'servidor'
        ? '88%'
        : pasoActual.direccion === 'vuelta'
          ? '46%'
          : '12%';

  return (
    <section
      aria-label="Simulador de petición HTTP de ida y vuelta"
      className="rounded-xl border border-borde bg-superficie p-4 sm:p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-borde pb-3">
        <div>
          <h3 className="text-lg font-semibold text-texto">Petición HTTP de ida y vuelta</h3>
          <p className="text-sm text-secundario">
            Recorre paso a paso qué ocurre entre el navegador y el servidor en cada solicitud.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setReproduciendo(false);
              setPasoIdx((i) => Math.max(0, i - 1));
            }}
            disabled={pasoIdx === 0}
            className="min-h-toque rounded-control border border-borde bg-fondo px-3 text-xs font-medium text-texto disabled:opacity-40 sm:text-sm"
          >
            Anterior
          </button>
          <button
            type="button"
            onClick={() => {
              setReproduciendo(false);
              setPasoIdx((i) => Math.min(pasos.length - 1, i + 1));
            }}
            disabled={pasoIdx === pasos.length - 1}
            className="min-h-toque rounded-control border border-acento bg-seleccion px-3 text-xs font-semibold text-acento disabled:opacity-40 sm:text-sm"
          >
            Siguiente
          </button>
          <button
            type="button"
            aria-pressed={reproduciendo}
            onClick={() => {
              if (pasoIdx === pasos.length - 1) setPasoIdx(0);
              setReproduciendo((r) => !r);
            }}
            className="min-h-toque rounded-control border border-borde bg-fondo px-3 text-xs font-medium text-texto sm:text-sm"
          >
            {reproduciendo ? 'Pausar' : 'Reproducir'}
          </button>
        </div>
      </div>

      {/* Selector de escenario */}
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Escenarios HTTP">
        {ESCENARIOS_HTTP.map((esc) => (
          <button
            key={esc.id}
            type="button"
            aria-pressed={escenarioId === esc.id}
            onClick={() => cambiarEscenario(esc.id)}
            className={`min-h-toque rounded-control border px-3 font-mono text-xs font-semibold ${
              escenarioId === esc.id
                ? 'border-acento bg-seleccion text-acento'
                : 'border-borde bg-fondo text-secundario'
            }`}
          >
            {esc.etiqueta}
          </button>
        ))}
      </div>

      {/* Carril Cliente <-> Servidor */}
      <div className="mb-4 rounded-lg border border-borde bg-fondo p-4">
        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3">
          <div className="rounded-control border border-borde bg-superficie px-3 py-2 text-center text-xs font-semibold text-texto">
            Navegador
          </div>
          <div className="relative h-10">
            <div className="absolute top-1/2 right-0 left-0 h-0.5 -translate-y-1/2 bg-borde" />
            <div
              className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-control border border-acento bg-seleccion px-2.5 py-1 font-mono text-xs font-semibold text-acento transition-transform"
              style={{ left: posicionPaquete }}
            >
              {pasoIdx < 3 ? escenario.metodo : escenario.codigo}
            </div>
          </div>
          <div className="rounded-control border border-borde bg-superficie px-3 py-2 text-center text-xs font-semibold text-texto">
            Servidor
          </div>
        </div>
      </div>

      {/* Detalle de petición y respuesta */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className={`rounded-lg border p-3 font-mono text-xs ${pasoIdx <= 2 ? 'border-acento bg-fondo' : 'border-borde bg-fondo opacity-80'}`}>
          <div className="mb-1.5 font-sans font-semibold text-texto">Petición (Request)</div>
          <div className="font-semibold text-acento">
            {escenario.metodo} {escenario.ruta} HTTP/2
          </div>
          {escenario.encabezadosPeticion.map((h) => (
            <div key={h} className="text-secundario">{h}</div>
          ))}
          {escenario.cuerpoPeticion && (
            <pre className="mt-2 overflow-x-auto rounded-control border border-borde bg-superficie p-2 text-[11px] text-texto">
              {escenario.cuerpoPeticion}
            </pre>
          )}
        </div>

        <div className={`rounded-lg border p-3 font-mono text-xs ${pasoIdx >= 4 ? 'border-acento bg-fondo' : 'border-borde bg-fondo opacity-80'}`}>
          <div className="mb-1.5 font-sans font-semibold text-texto">Respuesta (Response)</div>
          <div
            className="font-semibold"
            style={{
              color: escenario.codigo < 400 ? 'var(--color-exito, #156e3e)' : 'var(--color-error, #b91c1c)',
            }}
          >
            HTTP/2 {escenario.estadoTexto}
          </div>
          {escenario.encabezadosRespuesta.map((h) => (
            <div key={h} className="text-secundario">{h}</div>
          ))}
          <pre className="mt-2 overflow-x-auto rounded-control border border-borde bg-superficie p-2 text-[11px] text-texto">
            {escenario.cuerpoRespuesta}
          </pre>
        </div>
      </div>

      <p aria-live="polite" className="mt-4 rounded-control border-l-4 border-acento bg-fondo px-3 py-2 text-sm text-texto">
        <strong>{pasoActual.titulo}:</strong> {pasoActual.resumen}
      </p>
    </section>
  );
}
