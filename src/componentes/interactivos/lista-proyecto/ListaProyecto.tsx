import { useEffect, useRef, useState } from 'react';
import { alternarPaso, calcularAvanceProyecto } from '../../../lib/proyectos';
import type { ProyectoPuente } from '../../../lib/proyectos';
import { guardarEstadoProyecto, leerEstadoProyecto } from '../../../lib/proyectos-locales';
import { usarReducirMovimiento } from '../usarReducirMovimiento';

interface Props {
  proyecto: ProyectoPuente;
}

export function ListaProyecto({ proyecto }: Props) {
  const reducirMovimiento = usarReducirMovimiento();
  const [marcados, setMarcados] = useState<string[]>([]);
  const [hidratado, setHidratado] = useState(false);
  const [estadoGuardado, setEstadoGuardado] = useState('');
  const colaGuardado = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => {
    let activo = true;
    leerEstadoProyecto(proyecto.slug)
      .then((guardado) => {
        if (activo && guardado) setMarcados(guardado.pasos);
      })
      .catch(() => {
        // Sin IndexedDB disponible.
      })
      .finally(() => {
        if (activo) setHidratado(true);
      });
    return () => {
      activo = false;
    };
  }, [proyecto.slug]);

  const manejarCambio = (pasoId: string) => {
    setMarcados((prev) => {
      const siguientes = alternarPaso(prev, pasoId);
      setEstadoGuardado('Guardando...');
      colaGuardado.current = colaGuardado.current
        .catch(() => {})
        .then(() => guardarEstadoProyecto(proyecto.slug, siguientes))
        .then(() => setEstadoGuardado('Avance guardado en este navegador.'))
        .catch(() => setEstadoGuardado('No se pudo guardar el avance en este navegador.'));
      return siguientes;
    });
  };

  const avance = calcularAvanceProyecto(proyecto, marcados);
  const transicion = reducirMovimiento ? '' : 'transition-opacity duration-150';

  return (
    <section
      data-lista-proyecto={hidratado ? 'listo' : 'cargando'}
      className={`rounded-control border border-borde bg-superficie p-5 ${transicion}`}
      aria-labelledby="pasos-proyecto"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="pasos-proyecto" className="text-xl font-semibold">Pasos y lista de verificación</h2>
        <span className="text-sm font-semibold">
          {avance.completados} de {avance.total} ({avance.porcentaje} %)
        </span>
      </div>

      <progress
        max={100}
        value={avance.porcentaje}
        className="mt-2 block w-full accent-acento"
        aria-label={`Avance del proyecto ${proyecto.titulo}: ${avance.porcentaje} por ciento`}
      />

      <ul className="mt-4 divide-y divide-borde border-y border-borde">
        {proyecto.pasos.map((paso, idx) => {
          const marcado = marcados.includes(paso.id);
          return (
            <li key={paso.id} className="py-3">
              <label className="flex min-h-toque cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={marcado}
                  onChange={() => manejarCambio(paso.id)}
                  className="mt-1 h-5 w-5 shrink-0 accent-acento"
                />
                <span>
                  <span className="block font-semibold">
                    {idx + 1}. {paso.titulo}
                  </span>
                  <span className="mt-1 block text-sm text-secundario">{paso.detalle}</span>
                </span>
              </label>
            </li>
          );
        })}
      </ul>

      <p role="status" className="mt-3 text-sm text-secundario">
        {avance.terminado
          ? 'Completaste todos los pasos. Revisa los criterios de «terminado» abajo para cerrar el proyecto.'
          : estadoGuardado || 'Marca cada paso conforme lo completes; tu progreso se guarda localmente.'}
      </p>
    </section>
  );
}
