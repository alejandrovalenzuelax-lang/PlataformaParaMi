import { useMemo, useState } from 'react';
import { agruparPorLetra, etiquetaGrupo, filtrarGlosario } from '../../../lib/glosario';
import type { EntradaGlosario } from '../../../lib/glosario';
import { usarReducirMovimiento } from '../usarReducirMovimiento';

interface Props {
  entradas: EntradaGlosario[];
}

export function BuscadorGlosario({ entradas }: Props) {
  const reducirMovimiento = usarReducirMovimiento();
  const [consulta, setConsulta] = useState('');
  const [grupo, setGrupo] = useState('todos');

  const gruposDisponibles = useMemo(() => {
    const set = new Set(entradas.map((e) => etiquetaGrupo(e)));
    return [...set].sort((a, b) => a.localeCompare(b, 'es-MX'));
  }, [entradas]);

  const filtradas = useMemo(
    () => filtrarGlosario(entradas, consulta, grupo),
    [entradas, consulta, grupo],
  );
  const agrupadas = useMemo(() => agruparPorLetra(filtradas), [filtradas]);
  const transicion = reducirMovimiento ? '' : 'transition-opacity duration-150';

  return (
    <div className={`grid max-w-lectura gap-6 ${transicion}`}>
      <section className="rounded-control border border-borde bg-superficie p-4" aria-label="Filtros del glosario">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm">
            <span className="font-semibold">Buscar término o definición</span>
            <input
              type="search"
              value={consulta}
              onChange={(e) => setConsulta(e.target.value)}
              placeholder="Ej. caché, ALU, OWASP, Bayes..."
              className="min-h-toque rounded-control border border-borde bg-fondo px-3 py-2"
            />
          </label>

          <label className="grid gap-1 text-sm">
            <span className="font-semibold">Materia o camino</span>
            <select
              value={grupo}
              onChange={(e) => setGrupo(e.target.value)}
              className="min-h-toque rounded-control border border-borde bg-fondo px-3 py-2"
            >
              <option value="todos">Todos ({entradas.length})</option>
              {gruposDisponibles.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </label>
        </div>

        <p role="status" className="mt-3 text-sm text-secundario">
          Mostrando {filtradas.length} de {entradas.length} términos.
        </p>
      </section>

      {agrupadas.length > 0 && (
        <nav aria-label="Índice alfabético" className="flex flex-wrap gap-2">
          {agrupadas.map(({ letra }) => (
            <a
              key={letra}
              href={`#letra-${letra}`}
              className="inline-flex min-h-toque min-w-[2.5rem] items-center justify-center rounded-control border border-borde bg-superficie px-2 text-sm font-semibold text-acento hover:underline"
            >
              {letra}
            </a>
          ))}
        </nav>
      )}

      {agrupadas.length > 0 ? (
        <div className="grid gap-8">
          {agrupadas.map(({ letra, items }) => (
            <section key={letra} id={`letra-${letra}`} aria-labelledby={`titulo-letra-${letra}`}>
              <h2 id={`titulo-letra-${letra}`} className="border-b border-borde pb-1 text-xl font-semibold">
                {letra}
              </h2>
              <dl className="mt-3 grid gap-3">
                {items.map((item) => (
                  <div
                    key={item.id}
                    id={`termino-${item.id}`}
                    className="rounded-control border border-borde bg-superficie p-4"
                  >
                    <dt className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-semibold">{item.termino}</span>
                      <span className="text-xs text-secundario">{etiquetaGrupo(item)}</span>
                    </dt>
                    <dd className="mt-1 text-sm text-secundario">
                      <p>{item.definicion}</p>
                      <p className="mt-2">
                        <a href={item.leccion} className="font-medium text-acento underline underline-offset-4">
                          Ver en la lección
                        </a>
                      </p>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      ) : (
        <p className="rounded-control border border-borde bg-superficie p-5 text-secundario">
          No hay términos que coincidan con esa búsqueda. Prueba con otra palabra o limpia los filtros.
        </p>
      )}
    </div>
  );
}
