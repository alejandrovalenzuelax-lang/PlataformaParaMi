import { useId, useState } from 'react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import {
  ETIQUETA_ESTADO,
  ETIQUETA_ESTADO_PERMISO,
  ETIQUETA_PERMISO,
  aplicarEventoCiclo,
  cambiarPermiso,
  crearEstadoInicial,
  eventosDisponibles,
  intentarUsarFuncion,
  type ClavePermiso,
  type EstadoCicloVida,
  type EstadoPermiso,
  type EventoCicloVida,
} from './logica';

const ESTADOS_ORDENADOS: EstadoCicloVida[] = [
  'inactiva',
  'activa',
  'pausada',
  'segundo-plano',
  'terminada',
];

const ETIQUETA_EVENTO: Record<EventoCicloVida, string> = {
  abrir: 'Abrir app',
  dialogo_sistema: 'Mostrar diálogo del SO',
  volver_foco: 'Volver al primer plano',
  enviar_fondo: 'Enviar a segundo plano',
  regresar_app: 'Regresar a la app',
  presion_memoria: 'SO cierra por memoria',
  cerrar_usuario: 'Cerrar app',
};

const CLAVES_PERMISO: ClavePermiso[] = ['camara', 'ubicacion', 'notificaciones'];
const ESTADOS_PERMISO: EstadoPermiso[] = [
  'no-solicitado',
  'solo-en-uso',
  'concedido',
  'denegado',
];

export default function CicloVidaMovil() {
  const idTitulo = useId();
  const reducirMovimiento = usarReducirMovimiento();

  const [estado, setEstado] = useState(() => crearEstadoInicial());
  const [resultadoPrueba, setResultadoPrueba] = useState<{
    permitido: boolean;
    motivo: string;
  } | null>(null);

  const disponibles = eventosDisponibles(estado.ciclo);

  return (
    <section
      aria-labelledby={idTitulo}
      className="my-6 rounded-lg border border-borde bg-superficie p-5 text-texto"
    >
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-borde pb-3">
        <div>
          <p className="text-xs font-medium text-secundario">
            Simulador interactivo · FP35
          </p>
          <h3 id={idTitulo} className="mt-1 text-lg font-semibold text-texto">
            Ciclo de vida de una app móvil y permisos
          </h3>
        </div>
        <button
          type="button"
          onClick={() => {
            setEstado(crearEstadoInicial());
            setResultadoPrueba(null);
          }}
          className={[
            'min-h-toque rounded-md border border-borde bg-superficie-alt px-3 py-1.5 text-sm font-medium text-texto hover:border-borde-fuerte',
            reducirMovimiento ? '' : 'transition-colors',
          ].join(' ')}
        >
          Reiniciar simulador
        </button>
      </header>

      <div className="rounded-md border border-borde bg-superficie-alt p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-texto">Estado actual del proceso</h4>
          <span className="rounded-sm bg-superficie px-2 py-0.5 font-mono text-xs text-secundario">
            Borrador local: {estado.borradorGuardado ? 'guardado' : 'sin guardar'}
          </span>
        </div>

        <ol className="mt-3 grid gap-2 sm:grid-cols-5">
          {ESTADOS_ORDENADOS.map((est) => {
            const actual = estado.ciclo === est;
            return (
              <li
                key={est}
                aria-current={actual ? 'step' : undefined}
                className={[
                  'rounded-md border p-2.5 text-center text-xs font-medium',
                  reducirMovimiento ? '' : 'transition-colors',
                  actual
                    ? 'border-acento bg-acento-suave font-semibold text-texto'
                    : 'border-borde bg-superficie text-secundario',
                ].join(' ')}
              >
                {ETIQUETA_ESTADO[est]}
              </li>
            );
          })}
        </ol>

        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Eventos del ciclo de vida">
          {disponibles.map((ev) => (
            <button
              key={ev}
              type="button"
              onClick={() => {
                setEstado((prev) => aplicarEventoCiclo(prev, ev));
                setResultadoPrueba(null);
              }}
              className="min-h-toque rounded-md bg-acento px-3 py-1.5 text-sm font-medium text-sobre-acento hover:bg-acento-hover"
            >
              {ETIQUETA_EVENTO[ev]}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-md border border-borde bg-superficie-alt p-4">
        <h4 className="text-sm font-semibold text-texto">Permisos del dispositivo</h4>
        <p className="mt-1 text-xs text-secundario">
          Cambia el estado de cada permiso y prueba si el sistema operativo autoriza la función en el estado actual.
        </p>

        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {CLAVES_PERMISO.map((clave) => {
            const meta = ETIQUETA_PERMISO[clave];
            const idSelect = `${idTitulo}-${clave}`;
            return (
              <div
                key={clave}
                className="flex flex-col justify-between rounded-md border border-borde bg-superficie p-3"
              >
                <div>
                  <label htmlFor={idSelect} className="text-sm font-semibold text-texto">
                    {meta.nombre}
                  </label>
                  <p className="mt-0.5 text-xs text-secundario">{meta.uso}</p>
                  <select
                    id={idSelect}
                    value={estado.permisos[clave]}
                    onChange={(e) => {
                      setEstado((prev) =>
                        cambiarPermiso(prev, clave, e.target.value as EstadoPermiso),
                      );
                      setResultadoPrueba(null);
                    }}
                    className="mt-2 min-h-toque w-full rounded-md border border-borde-fuerte bg-superficie-alt px-2.5 py-1 text-xs text-texto"
                  >
                    {ESTADOS_PERMISO.map((ep) => (
                      <option key={ep} value={ep}>
                        {ETIQUETA_ESTADO_PERMISO[ep]}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => setResultadoPrueba(intentarUsarFuncion(estado, clave))}
                  className="mt-3 min-h-toque w-full rounded-md border border-borde bg-superficie-alt px-3 py-1.5 text-xs font-semibold text-texto hover:border-acento"
                >
                  Probar {meta.nombre.toLowerCase()}
                </button>
              </div>
            );
          })}
        </div>

        {resultadoPrueba && (
          <div
            aria-live="polite"
            className={[
              'mt-3 rounded-md border p-3 text-sm text-texto',
              resultadoPrueba.permitido
                ? 'border-exito bg-exito-suave'
                : 'border-aviso bg-aviso-suave',
            ].join(' ')}
          >
            <strong>{resultadoPrueba.permitido ? 'Permitido:' : 'Bloqueado:'}</strong>{' '}
            {resultadoPrueba.motivo}
          </div>
        )}
      </div>

      <p
        aria-live="polite"
        className="mt-4 rounded-md border border-borde bg-superficie-alt p-3 text-sm text-texto"
      >
        {estado.ultimoMensaje}
      </p>

      {estado.historial.length > 0 && (
        <div className="mt-4">
          <h4 className="text-xs font-semibold text-secundario">
            Últimas transiciones registradas
          </h4>
          <ol className="mt-2 space-y-1.5">
            {estado.historial.map((reg) => (
              <li
                key={reg.id}
                className="rounded-sm border border-borde bg-superficie-alt px-3 py-2 text-xs"
              >
                <span className="font-mono font-semibold text-acento">{reg.hooks}</span>
                <p className="mt-0.5 text-secundario">{reg.recomendacion}</p>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
