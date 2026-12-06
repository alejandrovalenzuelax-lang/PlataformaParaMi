import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import {
  contarOpcionesExploradas,
  evaluarDecision,
  obtenerEscenario,
  type EscenarioEtico,
  type NivelRiesgo,
} from './logica';

export interface PropsDecisionEtica {
  escenarioId?: string;
  escenario?: EscenarioEtico;
}

function clasesRiesgo(riesgo: NivelRiesgo): string {
  switch (riesgo) {
    case 'bajo':
      return 'border-exito bg-exito-suave text-exito';
    case 'medio':
      return 'border-aviso bg-aviso-suave text-aviso';
    case 'alto':
      return 'border-error bg-error-suave text-error';
  }
}

export default function DecisionEtica({ escenarioId, escenario: escenarioProp }: PropsDecisionEtica) {
  const escenario = obtenerEscenario(escenarioId, escenarioProp);
  const reducirMovimiento = usarReducirMovimiento();
  const idTitulo = useId();
  const [seleccionada, setSeleccionada] = useState<string | null>(null);
  const [exploradas, setExploradas] = useState<Set<string>>(() => new Set());
  const botonesRef = useRef<Array<HTMLButtonElement | null>>([]);
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!seleccionada || reducirMovimiento || !panelRef.current) return;

    const nodo = panelRef.current;
    nodo.animate(
      [
        { opacity: 0, transform: 'translateY(6px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ],
      { duration: 200, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
    );
  }, [seleccionada, reducirMovimiento]);

  if (!escenario) {
    return (
      <div className="my-6 rounded-lg border border-borde bg-superficie p-4 text-sm text-secundario">
        Escenario ético no disponible.
      </div>
    );
  }

  const resultado = seleccionada ? evaluarDecision(escenario, seleccionada) : undefined;
  const progreso = contarOpcionesExploradas(exploradas, escenario.opciones.length);

  function elegir(id: string) {
    setSeleccionada(id);
    setExploradas((prev) => {
      const siguiente = new Set(prev);
      siguiente.add(id);
      return siguiente;
    });
  }

  function reiniciar() {
    setSeleccionada(null);
    setExploradas(new Set());
  }

  function manejarTeclado(evento: KeyboardEvent<HTMLButtonElement>, indice: number) {
    const total = escenario!.opciones.length;
    let destino = -1;

    if (evento.key === 'ArrowDown' || evento.key === 'ArrowRight') {
      destino = (indice + 1) % total;
    } else if (evento.key === 'ArrowUp' || evento.key === 'ArrowLeft') {
      destino = (indice - 1 + total) % total;
    } else if (evento.key === 'Home') {
      destino = 0;
    } else if (evento.key === 'End') {
      destino = total - 1;
    }

    if (destino >= 0) {
      evento.preventDefault();
      botonesRef.current[destino]?.focus();
    }
  }

  return (
    <section
      aria-labelledby={idTitulo}
      className="my-6 rounded-lg border border-borde bg-superficie p-5 text-texto"
    >
      <header className="mb-4 flex flex-wrap items-start justify-between gap-2 border-b border-borde pb-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-secundario">
            Simulador de decisión ética
          </p>
          <h3 id={idTitulo} className="mt-1 text-lg font-semibold text-texto">
            {escenario.titulo}
          </h3>
        </div>
        <span className="rounded-full border border-borde bg-superficie-alt px-3 py-1 text-xs font-medium text-secundario">
          Exploradas: {progreso.exploradas}/{progreso.total}
        </span>
      </header>

      <p className="mb-3 text-sm leading-relaxed text-texto">{escenario.contexto}</p>
      <p className="mb-3 text-sm font-semibold text-texto">{escenario.pregunta}</p>

      <div
        role="group"
        aria-label="Opciones de decisión"
        className="grid gap-2"
      >
        {escenario.opciones.map((opcion, indice) => {
          const activa = seleccionada === opcion.id;
          const vista = exploradas.has(opcion.id);

          return (
            <button
              key={opcion.id}
              ref={(el) => {
                botonesRef.current[indice] = el;
              }}
              type="button"
              aria-pressed={activa}
              onClick={() => elegir(opcion.id)}
              onKeyDown={(evento) => manejarTeclado(evento, indice)}
              className={[
                'min-h-toque w-full rounded-md border px-4 py-3 text-left text-sm transition-colors',
                activa
                  ? 'border-acento bg-acento-suave text-texto font-medium'
                  : 'border-borde bg-superficie-alt text-texto hover:border-borde-fuerte',
              ].join(' ')}
            >
              <span className="flex items-center justify-between gap-2">
                <span>{opcion.etiqueta}</span>
                {vista && (
                  <span className="shrink-0 text-xs text-secundario">
                    {activa ? 'Seleccionada' : 'Revisada'}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      <div aria-live="polite" className="mt-4">
        {resultado ? (
          <div
            ref={panelRef}
            className="rounded-md border border-borde bg-superficie-alt p-4"
          >
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span
                className={[
                  'rounded-full border px-2.5 py-0.5 text-xs font-semibold',
                  clasesRiesgo(resultado.opcion.riesgo),
                ].join(' ')}
              >
                {resultado.etiquetaRiesgo}
              </span>
              <span className="rounded-full border border-borde bg-superficie px-2.5 py-0.5 text-xs font-medium text-texto">
                Marco principal: {resultado.marco.nombre}
              </span>
            </div>

            <p className="mb-3 text-sm text-texto">{resultado.opcion.resumen}</p>

            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div className="rounded border border-borde bg-superficie p-3">
                <dt className="font-semibold text-texto">Consecuencia inmediata</dt>
                <dd className="mt-1 text-secundario">{resultado.opcion.consecuenciaInmediata}</dd>
              </div>
              <div className="rounded border border-borde bg-superficie p-3">
                <dt className="font-semibold text-texto">Consecuencia a largo plazo</dt>
                <dd className="mt-1 text-secundario">{resultado.opcion.consecuenciaLargoPlazo}</dd>
              </div>
            </dl>

            <div className="mt-3 space-y-2 rounded border border-borde bg-superficie p-3 text-sm">
              <p className="text-texto">
                <strong className="font-semibold">Análisis ({resultado.marco.nombre}):</strong>{' '}
                {resultado.opcion.explicacionMarco}
              </p>
              <p className="text-texto">
                <strong className="font-semibold">Código de Ética de la ACM:</strong>{' '}
                {resultado.opcion.principioAcm}
              </p>
              <p className="text-secundario">
                <strong className="font-semibold text-texto">Actores afectados:</strong>{' '}
                {resultado.opcion.actoresAfectados.join(' · ')}
              </p>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-secundario">
              <span>
                {progreso.completo
                  ? 'Ya comparaste todas las opciones de este caso.'
                  : 'Prueba las demás opciones para comparar consecuencias y marcos.'}
              </span>
              <button
                type="button"
                onClick={reiniciar}
                className="min-h-toque rounded border border-borde bg-superficie px-3 py-1.5 text-xs font-medium text-acento underline underline-offset-4 hover:border-acento"
              >
                Reiniciar análisis
              </button>
            </div>
          </div>
        ) : (
          <p className="rounded-md border border-dashed border-borde p-3 text-sm text-secundario">
            Elige una opción (puedes moverte con las flechas del teclado) para ver sus consecuencias inmediatas, su impacto a largo plazo y el marco ético que la analiza.
          </p>
        )}
      </div>
    </section>
  );
}
