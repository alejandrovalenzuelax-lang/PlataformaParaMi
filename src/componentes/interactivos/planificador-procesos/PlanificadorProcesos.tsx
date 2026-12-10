import { useMemo, useState } from 'react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import { PROCESOS_EJEMPLO, simularPlanificacion } from './logica';
import type { AlgoritmoPlanificacion } from './logica';

const ANCHO_LINEA = 600;
const MARGEN_X = 20;

export function PlanificadorProcesos() {
  const reducirMovimiento = usarReducirMovimiento();
  const [algoritmo, setAlgoritmo] = useState<AlgoritmoPlanificacion>('FCFS');
  const [quantum, setQuantum] = useState(2);

  const resultado = useMemo(
    () => simularPlanificacion(PROCESOS_EJEMPLO, algoritmo, quantum),
    [algoritmo, quantum],
  );

  const escala = ANCHO_LINEA / Math.max(1, resultado.tiempoTotal);
  const transicion = reducirMovimiento ? '' : 'transition-opacity duration-150';

  return (
    <section
      className={`my-6 grid gap-4 rounded-control border border-borde bg-superficie p-5 ${transicion}`}
      aria-labelledby="titulo-planificador-cpu"
    >
      <div>
        <h3 id="titulo-planificador-cpu" className="text-lg font-semibold">
          Simulador de planificación de procesos
        </h3>
        <p className="mt-1 text-sm text-secundario">
          Compara FCFS, SJF y Round Robin sobre los mismos cuatro procesos (P1=8, P2=4, P3=2, P4=5) y mide la espera y el retorno promedio.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Algoritmo de planificación">
          {(['FCFS', 'SJF', 'RR'] as const).map((alg) => (
            <button
              key={alg}
              type="button"
              aria-pressed={algoritmo === alg}
              onClick={() => setAlgoritmo(alg)}
              className="min-h-toque rounded-control border border-borde bg-fondo px-4 py-2 text-sm font-semibold aria-pressed:border-acento aria-pressed:bg-seleccion aria-pressed:text-acento"
            >
              {alg === 'RR' ? 'Round Robin' : alg}
            </button>
          ))}
        </div>

        {algoritmo === 'RR' && (
          <label className="flex items-center gap-2 text-sm">
            <span className="font-semibold">Quantum: {quantum} ms</span>
            <input
              type="range"
              min={1}
              max={6}
              value={quantum}
              onChange={(e) => setQuantum(Number(e.target.value))}
              className="accent-acento"
            />
          </label>
        )}
      </div>

      <p role="status" className="rounded-control bg-seleccion p-3 text-sm text-acento">
        Espera promedio: <strong>{resultado.esperaPromedio} ms</strong> · Retorno promedio:{' '}
        <strong>{resultado.retornoPromedio} ms</strong> · Tiempo total: <strong>{resultado.tiempoTotal} ms</strong>
      </p>

      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Diagrama de tiempos de CPU">
        <svg
          viewBox={`0 0 ${ANCHO_LINEA + MARGEN_X * 2} 92`}
          role="img"
          aria-label={`Diagrama de planificación ${algoritmo}: espera promedio ${resultado.esperaPromedio} ms, retorno promedio ${resultado.retornoPromedio} ms`}
          className="h-auto min-w-[560px] w-full"
        >
          {resultado.segmentos.map((seg, idx) => {
            const x = MARGEN_X + seg.inicio * escala;
            const w = Math.max(12, (seg.fin - seg.inicio) * escala);
            const esPar = idx % 2 === 0;
            return (
              <g key={`${seg.proceso}-${seg.inicio}`}>
                <rect
                  x={x}
                  y={16}
                  width={w}
                  height={38}
                  rx={4}
                  fill={esPar ? 'var(--color-seleccion)' : 'var(--color-fondo)'}
                  stroke="var(--color-acento)"
                  strokeWidth={1.25}
                />
                <text
                  x={x + w / 2}
                  y={39}
                  textAnchor="middle"
                  fill="var(--color-texto)"
                  className="text-xs font-semibold"
                >
                  {seg.proceso}
                </text>
                <text
                  x={x}
                  y={72}
                  textAnchor="middle"
                  fill="var(--color-secundario)"
                  className="text-[10px]"
                >
                  {seg.inicio}
                </text>
              </g>
            );
          })}
          <text
            x={MARGEN_X + resultado.tiempoTotal * escala}
            y={72}
            textAnchor="middle"
            fill="var(--color-secundario)"
            className="text-[10px]"
          >
            {resultado.tiempoTotal}
          </text>
        </svg>
      </div>

      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Tabla de tiempos por proceso">
        <table className="w-full border-collapse text-start text-sm">
          <thead>
            <tr className="border-b border-borde">
              <th className="py-2 pe-3 font-semibold">Proceso</th>
              <th className="py-2 pe-3 font-semibold">Llegada</th>
              <th className="py-2 pe-3 font-semibold">Ráfaga</th>
              <th className="py-2 pe-3 font-semibold">Fin</th>
              <th className="py-2 pe-3 font-semibold">Retorno</th>
              <th className="py-2 font-semibold">Espera</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-borde">
            {resultado.metricas.map((m) => (
              <tr key={m.id}>
                <td className="py-2 pe-3 font-mono font-semibold">{m.id}</td>
                <td className="py-2 pe-3 font-mono">{m.llegada} ms</td>
                <td className="py-2 pe-3 font-mono">{m.rafaga} ms</td>
                <td className="py-2 pe-3 font-mono">{m.fin} ms</td>
                <td className="py-2 pe-3 font-mono">{m.retorno} ms</td>
                <td className="py-2 font-mono">{m.espera} ms</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
