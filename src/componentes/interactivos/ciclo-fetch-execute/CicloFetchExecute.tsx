import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import {
  avanzarPasoCpu,
  crearEstadoInicialCpu,
  type EstadoCpu,
  type FaseCiclo,
} from './logica';

gsap.registerPlugin(useGSAP);

const FASES: { id: FaseCiclo; titulo: string }[] = [
  { id: 'BUSCAR', titulo: '1. Buscar (Fetch)' },
  { id: 'DECODIFICAR', titulo: '2. Decodificar' },
  { id: 'EJECUTAR', titulo: '3. Ejecutar' },
  { id: 'ESCRIBIR', titulo: '4. Actualizar PC' },
];

export function CicloFetchExecute() {
  const [historial, setHistorial] = useState<EstadoCpu[]>(() => [crearEstadoInicialCpu()]);
  const [indice, setIndice] = useState(0);
  const [reproduciendo, setReproduciendo] = useState(false);

  const reducirMovimiento = usarReducirMovimiento();
  const contenedorRef = useRef<HTMLDivElement>(null);

  const estado = historial[indice];

  const siguiente = () => {
    if (estado.detenido) {
      setReproduciendo(false);
      return;
    }
    if (indice < historial.length - 1) {
      setIndice((i) => i + 1);
      return;
    }
    const proximo = avanzarPasoCpu(estado);
    setHistorial((prev) => [...prev, proximo]);
    setIndice((i) => i + 1);
    if (proximo.detenido) setReproduciendo(false);
  };

  const anterior = () => {
    setReproduciendo(false);
    setIndice((i) => Math.max(0, i - 1));
  };

  const reiniciar = () => {
    setReproduciendo(false);
    setHistorial([crearEstadoInicialCpu()]);
    setIndice(0);
  };

  // Reproducción automática (se detiene si se activa reducir movimiento)
  useEffect(() => {
    if (!reproduciendo || reducirMovimiento || estado.detenido) return;
    const id = window.setInterval(() => {
      siguiente();
    }, 1400);
    return () => window.clearInterval(id);
  });

  useEffect(() => {
    if (reducirMovimiento && reproduciendo) setReproduciendo(false);
  }, [reducirMovimiento, reproduciendo]);

  useGSAP(
    () => {
      if (reducirMovimiento || estado.busActivo === 'ninguno') return;
      const dx = estado.busActivo === 'acc-a-ram' ? -18 : 18;
      gsap.fromTo(
        '[data-paquete-bus]',
        { x: -dx, opacity: 0.2 },
        { x: dx, opacity: 1, duration: 0.36, ease: 'power2.out' },
      );
    },
    { scope: contenedorRef, dependencies: [indice, estado.busActivo, reducirMovimiento] },
  );

  return (
    <section
      ref={contenedorRef}
      aria-label="Ciclo de búsqueda y ejecución del procesador"
      className="rounded-xl border border-borde bg-superficie p-4 sm:p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-borde pb-3">
        <div>
          <h3 className="text-lg font-semibold text-texto">Ciclo de búsqueda y ejecución (CPU)</h3>
          <p className="text-sm text-secundario">
            Sigue cómo el procesador suma 5 + 7 y guarda el resultado en RAM[6].
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {reducirMovimiento && (
            <span className="rounded-control border border-borde bg-fondo px-2 py-1 text-xs text-secundario">
              Modo sin movimiento
            </span>
          )}
          <button
            type="button"
            onClick={anterior}
            disabled={indice === 0}
            className="min-h-toque rounded-control border border-borde bg-fondo px-3 text-sm font-medium text-texto disabled:opacity-40"
          >
            Anterior
          </button>
          <button
            type="button"
            onClick={siguiente}
            disabled={estado.detenido}
            className="min-h-toque rounded-control border border-acento bg-seleccion px-3 text-sm font-semibold text-acento disabled:opacity-40"
          >
            Siguiente paso
          </button>
          {!reducirMovimiento && (
            <button
              type="button"
              onClick={() => setReproduciendo((r) => !r)}
              disabled={estado.detenido}
              aria-pressed={reproduciendo}
              className="min-h-toque rounded-control border border-borde bg-fondo px-3 text-sm font-medium text-texto disabled:opacity-40"
            >
              {reproduciendo ? 'Pausar' : 'Reproducir'}
            </button>
          )}
          <button
            type="button"
            onClick={reiniciar}
            className="min-h-toque rounded-control border border-borde bg-fondo px-3 text-sm font-medium text-texto"
          >
            Reiniciar
          </button>
        </div>
      </div>

      {/* Barra de fases */}
      <ol className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {FASES.map((f) => {
          const activa = !estado.detenido && estado.fase === f.id;
          return (
            <li
              key={f.id}
              className={`rounded-control border px-3 py-2 text-center text-xs font-medium ${
                activa ? 'border-acento bg-seleccion text-acento font-semibold' : 'border-borde bg-fondo text-secundario'
              }`}
            >
              {f.titulo}
            </li>
          );
        })}
      </ol>

      {/* CPU + Bus + RAM */}
      <div className="grid gap-4 lg:grid-cols-[1fr_auto_1fr] lg:items-center">
        {/* Registros CPU */}
        <div className="rounded-lg border border-borde bg-fondo p-3">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-texto">CPU (Ciclo #{estado.ciclo})</span>
            <span className="font-mono text-secundario">{estado.detenido ? 'DETENIDO' : estado.fase}</span>
          </div>
          <dl className="grid grid-cols-2 gap-2 font-mono text-xs">
            {[
              ['PC (Contador)', String(estado.pc)],
              ['ACC (Acumulador)', String(estado.acc)],
              ['IR (Instrucción)', estado.ir],
              ['MAR / MDR', `${estado.mar} / ${estado.mdr}`],
            ].map(([clave, valor]) => (
              <div key={clave} className="rounded-control border border-borde bg-superficie p-2">
                <dt className="font-sans text-[11px] text-secundario">{clave}</dt>
                <dd className="mt-0.5 text-sm font-semibold text-texto">{valor}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Bus de datos/direcciones */}
        <div className="flex flex-col items-center justify-center px-2 py-1 text-center">
          <span className="text-[11px] font-medium text-secundario">Bus del sistema</span>
          <div className="mt-1 flex h-10 w-36 items-center justify-center rounded-control border border-borde bg-fondo">
            <span
              data-paquete-bus
              className="rounded-control px-2 py-0.5 font-mono text-xs font-semibold"
              style={{
                backgroundColor:
                  estado.busActivo === 'ninguno' ? 'transparent' : 'var(--color-seleccion)',
                color:
                  estado.busActivo === 'ninguno' ? 'var(--color-secundario)' : 'var(--color-acento)',
              }}
            >
              {estado.busActivo === 'ninguno' ? 'En reposo' : estado.mdr}
            </span>
          </div>
        </div>

        {/* Memoria RAM */}
        <div className="rounded-lg border border-borde bg-fondo p-3">
          <p className="mb-2 text-xs font-semibold text-texto">Memoria RAM</p>
          <ul className="space-y-1 font-mono text-xs">
            {estado.memoria.map((celda) => {
              const apuntadaPc = celda.direccion === estado.pc && !estado.detenido;
              const apuntadaMar = celda.direccion === estado.mar && estado.busActivo !== 'ninguno';
              return (
                <li
                  key={celda.direccion}
                  className={`flex items-center justify-between rounded-control border px-2.5 py-1.5 ${
                    apuntadaMar
                      ? 'border-acento bg-seleccion text-acento font-semibold'
                      : apuntadaPc
                        ? 'border-borde bg-superficie text-texto font-medium'
                        : 'border-transparent bg-superficie text-secundario'
                  }`}
                >
                  <span>[{celda.direccion}]</span>
                  <span>{celda.texto}</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Explicación del paso actual */}
      <p
        aria-live="polite"
        className="mt-4 rounded-control border-l-4 border-acento bg-fondo px-3 py-2 text-sm text-texto"
      >
        {estado.explicacion}
      </p>
    </section>
  );
}
