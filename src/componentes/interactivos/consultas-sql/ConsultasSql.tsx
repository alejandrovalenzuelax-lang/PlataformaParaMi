import { useId, useState } from 'react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import { EJEMPLOS_SQL, ejecutarConsultaSql, type RespuestaSql } from './logica';

export default function ConsultasSql() {
  const idTitulo = useId();
  const idEntrada = useId();
  const reducirMovimiento = usarReducirMovimiento();
  const [consulta, setConsulta] = useState(EJEMPLOS_SQL[0].consulta);
  const [resultado, setResultado] = useState<RespuestaSql>(() =>
    ejecutarConsultaSql(EJEMPLOS_SQL[0].consulta),
  );

  function ejecutar(texto: string) {
    setConsulta(texto);
    setResultado(ejecutarConsultaSql(texto));
  }

  return (
    <section
      aria-labelledby={idTitulo}
      className="my-6 rounded-lg border border-borde bg-superficie p-5 text-texto"
    >
      <header className="mb-4 border-b border-borde pb-3">
        <p className="text-xs font-medium uppercase tracking-wide text-secundario">
          Simulador SQL local (datos ficticios)
        </p>
        <h3 id={idTitulo} className="mt-1 text-lg font-semibold text-texto">
          Consultas sobre clientes y pedidos
        </h3>
        <p className="mt-1 text-xs text-secundario">
          Tablas disponibles: <code>clientes(id, nombre, ciudad)</code> y{' '}
          <code>pedidos(id, cliente_id, producto, categoria, total, estado)</code>.
        </p>
      </header>

      <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Consultas de ejemplo">
        {EJEMPLOS_SQL.map((ejemplo) => (
          <button
            key={ejemplo.id}
            type="button"
            onClick={() => ejecutar(ejemplo.consulta)}
            className="min-h-toque rounded-md border border-borde bg-superficie-alt px-3 py-1.5 text-xs font-medium text-texto hover:border-acento"
          >
            {ejemplo.titulo}
          </button>
        ))}
      </div>

      <label htmlFor={idEntrada} className="block text-sm font-medium text-texto">
        Consulta SQL (SELECT, JOIN, WHERE, GROUP BY, ORDER BY, LIMIT)
      </label>
      <textarea
        id={idEntrada}
        rows={3}
        value={consulta}
        onChange={(e) => setConsulta(e.target.value)}
        className="mt-1.5 w-full rounded-md border border-borde bg-superficie-alt p-3 font-mono text-sm text-texto"
      />

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setResultado(ejecutarConsultaSql(consulta))}
          className={[
            'min-h-toque rounded-md bg-acento px-4 py-2 text-sm font-medium text-sobre-acento hover:bg-acento-hover',
            reducirMovimiento ? '' : 'transition-colors',
          ].join(' ')}
        >
          Ejecutar consulta
        </button>
        <span className="text-xs text-secundario">
          {resultado.ok
            ? `${resultado.totalFilas} fila${resultado.totalFilas === 1 ? '' : 's'} devuelta${resultado.totalFilas === 1 ? '' : 's'}.`
            : 'Revisa la sintaxis SQL.'}
        </span>
      </div>

      <div aria-live="polite" className="mt-4">
        {resultado.ok ? (
          <div
            tabIndex={0}
            role="region"
            aria-label="Tabla de resultados SQL"
            className="overflow-x-auto rounded-md border border-borde"
          >
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-borde bg-superficie-alt">
                  {resultado.columnas.map((col) => (
                    <th key={col} className="px-3 py-2 font-mono text-xs font-semibold text-texto">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-borde">
                {resultado.filas.length === 0 ? (
                  <tr>
                    <td
                      colSpan={Math.max(1, resultado.columnas.length)}
                      className="px-3 py-3 text-secundario"
                    >
                      La consulta no devolvió filas.
                    </td>
                  </tr>
                ) : (
                  resultado.filas.map((fila, i) => (
                    <tr key={i} className="bg-superficie">
                      {resultado.columnas.map((col) => (
                        <td key={col} className="px-3 py-2 text-texto">
                          {String(fila[col] ?? '')}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="rounded-md border border-error bg-error-suave p-3 text-sm text-error">
            {resultado.mensaje}
          </p>
        )}
      </div>
    </section>
  );
}
