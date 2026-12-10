import { useState } from 'react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import { obtenerPasoNormalizacion, PASOS_NORMALIZACION } from './logica';
import type { FormaNormal } from './logica';

export function AsistenteNormalizacion() {
  const reducirMovimiento = usarReducirMovimiento();
  const [forma, setForma] = useState<FormaNormal>('0FN');

  const paso = obtenerPasoNormalizacion(forma);
  const transicion = reducirMovimiento ? '' : 'transition-opacity duration-150';

  return (
    <section
      className={`my-6 grid gap-4 rounded-control border border-borde bg-superficie p-5 ${transicion}`}
      aria-labelledby="titulo-normalizacion"
    >
      <div>
        <h3 id="titulo-normalizacion" className="text-lg font-semibold">
          Asistente paso a paso: de 0FN a 1FN, 2FN y 3FN
        </h3>
        <p className="mt-1 text-sm text-secundario">
          Avanza por cada forma normal para ver qué anomalía se corrige y cómo se dividen las tablas.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Elegir etapa de normalización">
        {PASOS_NORMALIZACION.map((p) => (
          <button
            key={p.forma}
            type="button"
            aria-pressed={forma === p.forma}
            onClick={() => setForma(p.forma)}
            className="min-h-toque rounded-control border border-borde bg-fondo px-4 py-2 font-mono text-sm font-semibold aria-pressed:border-acento aria-pressed:bg-seleccion aria-pressed:text-acento"
          >
            {p.forma}
          </button>
        ))}
      </div>

      <div role="status" className="rounded-control bg-seleccion p-3 text-sm text-acento">
        <p className="font-semibold">{paso.titulo}</p>
        <p className="mt-1">{paso.problemaResuelto}</p>
        <p className="mt-1 text-xs">{paso.dependencias.join(' ')}</p>
      </div>

      <div className="grid gap-4">
        {paso.tablas.map((t) => (
          <div key={t.nombre} className="rounded-control border border-borde bg-fondo p-3">
            <p className="text-sm font-semibold">
              <span className="font-mono">{t.nombre}</span>{' '}
              <span className="text-xs font-normal text-secundario">· PK: {t.llavePrimaria}</span>
            </p>
            <div className="mt-2 overflow-x-auto" tabIndex={0} role="region" aria-label={`Tabla ${t.nombre}`}>
              <table className="w-full border-collapse text-start text-xs">
                <thead>
                  <tr className="border-b border-borde">
                    {t.columnas.map((col) => (
                      <th key={col} className="py-1 pe-3 font-mono font-semibold">{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-borde">
                  {t.filas.map((fila, idx) => (
                    <tr key={idx}>
                      {fila.map((celda, cIdx) => (
                        <td key={cIdx} className="py-1 pe-3">{celda}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
