import { useMemo, useState } from 'react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import { calcularRutaCritica, TAREAS_INICIALES } from './logica';
import type { TareaProyecto } from './logica';

const ALTO_FILA = 36;
const INICIO_BARRAS_X = 190;
const ANCHO_GANTT = 420;

export function RutaCriticaGantt() {
  const reducirMovimiento = usarReducirMovimiento();
  const [tareas, setTareas] = useState<TareaProyecto[]>(() => TAREAS_INICIALES.map((t) => ({ ...t })));

  const resultado = useMemo(() => calcularRutaCritica(tareas), [tareas]);

  const cambiarDuracion = (id: string, delta: number) => {
    setTareas((prev) =>
      prev.map((t) => (t.id === id ? { ...t, duracion: Math.max(1, Math.min(20, t.duracion + delta)) } : t)),
    );
  };

  const altoSvg = 40 + resultado.tareas.length * ALTO_FILA + 16;
  const escalaX = ANCHO_GANTT / Math.max(1, resultado.duracionTotal);
  const transicion = reducirMovimiento ? '' : 'transition-opacity duration-150';

  return (
    <section
      className={`my-6 grid gap-4 rounded-control border border-borde bg-superficie p-5 ${transicion}`}
      aria-labelledby="titulo-gantt-cpm"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h3 id="titulo-gantt-cpm" className="text-lg font-semibold">
            Estimador de ruta crítica y diagrama de Gantt
          </h3>
          <p className="mt-1 text-sm text-secundario">
            Ajusta los días de cada tarea y observa cómo cambian la duración total, las holguras y la ruta crítica.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setTareas(TAREAS_INICIALES.map((t) => ({ ...t })))}
          className="min-h-toque rounded-control border border-borde px-3 py-1 text-sm"
        >
          Restablecer
        </button>
      </div>

      <p role="status" className="rounded-control bg-seleccion p-3 text-sm text-acento">
        Duración mínima del proyecto: <strong>{resultado.duracionTotal} días</strong> · Ruta crítica:{' '}
        <strong>{resultado.rutaCritica.join(' → ')}</strong>
      </p>

      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Diagrama de Gantt del proyecto">
        <svg
          viewBox={`0 0 ${INICIO_BARRAS_X + ANCHO_GANTT + 30} ${altoSvg}`}
          role="img"
          aria-label={`Diagrama de Gantt con duración total de ${resultado.duracionTotal} días y ruta crítica ${resultado.rutaCritica.join(', ')}`}
          className="h-auto min-w-[600px] w-full"
        >
          <text x={12} y={24} fill="var(--color-secundario)" className="text-xs font-semibold">
            Tarea
          </text>
          <text x={INICIO_BARRAS_X} y={24} fill="var(--color-secundario)" className="text-xs font-semibold">
            Día 0
          </text>
          <text
            x={INICIO_BARRAS_X + ANCHO_GANTT}
            y={24}
            textAnchor="end"
            fill="var(--color-secundario)"
            className="text-xs font-semibold"
          >
            Día {resultado.duracionTotal}
          </text>

          {resultado.tareas.map((t, idx) => {
            const y = 38 + idx * ALTO_FILA;
            const xBarra = INICIO_BARRAS_X + t.inicioTemprano * escalaX;
            const anchoBarra = Math.max(8, t.duracion * escalaX);
            return (
              <g key={t.id}>
                <text x={12} y={y + 18} fill="var(--color-texto)" className="text-xs">
                  {t.id} · {t.nombre.length > 22 ? `${t.nombre.slice(0, 21)}…` : t.nombre}
                </text>
                <rect
                  x={xBarra}
                  y={y + 4}
                  width={anchoBarra}
                  height={20}
                  rx={4}
                  fill={t.critica ? 'var(--color-acento)' : 'var(--color-seleccion)'}
                  stroke="var(--color-acento)"
                  strokeWidth={1}
                />
                <text
                  x={xBarra + anchoBarra + 6}
                  y={y + 18}
                  fill="var(--color-secundario)"
                  className="text-[11px]"
                >
                  {t.duracion}d{t.holgura > 0 ? ` (+${t.holgura}h)` : ''}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Controles de duración y tabla de holguras">
        <table className="w-full border-collapse text-start text-sm">
          <thead>
            <tr className="border-b border-borde">
              <th className="py-2 pe-3 font-semibold">Tarea</th>
              <th className="py-2 pe-3 font-semibold">Depende de</th>
              <th className="py-2 pe-3 font-semibold">Duración</th>
              <th className="py-2 pe-3 font-semibold">Holgura</th>
              <th className="py-2 font-semibold">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-borde">
            {resultado.tareas.map((t) => (
              <tr key={t.id}>
                <td className="py-2 pe-3 font-medium">{t.id} · {t.nombre}</td>
                <td className="py-2 pe-3 text-secundario">{t.dependeDe.length ? t.dependeDe.join(', ') : '—'}</td>
                <td className="py-2 pe-3">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={`Reducir duración de ${t.id}`}
                      onClick={() => cambiarDuracion(t.id, -1)}
                      className="min-h-toque min-w-[2.5rem] rounded-control border border-borde px-2 font-semibold"
                    >
                      −
                    </button>
                    <span className="w-10 text-center font-mono">{t.duracion} d</span>
                    <button
                      type="button"
                      aria-label={`Aumentar duración de ${t.id}`}
                      onClick={() => cambiarDuracion(t.id, 1)}
                      className="min-h-toque min-w-[2.5rem] rounded-control border border-borde px-2 font-semibold"
                    >
                      +
                    </button>
                  </div>
                </td>
                <td className="py-2 pe-3 font-mono">{t.holgura} d</td>
                <td className={t.critica ? 'py-2 font-semibold text-acento' : 'py-2 text-secundario'}>
                  {t.critica ? 'Ruta crítica' : 'Con holgura'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
