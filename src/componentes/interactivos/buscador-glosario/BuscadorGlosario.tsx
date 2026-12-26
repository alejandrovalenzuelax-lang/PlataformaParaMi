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
    <div className={`grid gap-8 lg:grid-cols-[20rem_minmax(0,1fr)] lg:items-start ${transicion}`}>
      <aside className="grid gap-5 lg:sticky lg:top-6">
        <section className="tarjeta" aria-label="Filtros del glosario">
          <div className="grid gap-4">
            <label className="grid gap-1.5">
              <span className="etiqueta-campo">Buscar término o definición</span>
              <input
                type="search"
                value={consulta}
                onChange={(e) => setConsulta(e.target.value)}
                placeholder="Ej. caché, ALU, OWASP, Bayes..."
                className="campo"
              />
            </label>

            <label className="grid gap-1.5">
              <span className="etiqueta-campo">Materia o camino</span>
              <select
                value={grupo}
                onChange={(e) => setGrupo(e.target.value)}
                className="campo"
              >
                <option value="todos">Todos ({entradas.length})</option>
                {gruposDisponibles.map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </label>
          </div>

          <p role="status" className="mt-3 text-sm text-secundario tabular-nums">
            Mostrando {filtradas.length} de {entradas.length} términos.
          </p>
        </section>

        {agrupadas.length > 0 && (
          <nav aria-label="Índice alfabético" className="flex flex-wrap gap-1.5">
            {agrupadas.map(({ letra }) => (
              <a
                key={letra}
                href={`#letra-${letra}`}
                className="chip min-w-[2.5rem] justify-center font-mono font-semibold"
              >
                {letra}
              </a>
            ))}
          </nav>
        )}
      </aside>

      <div className="min-w-0">
        {agrupadas.length > 0 ? (
          <div className="grid gap-8">
            {agrupadas.map(({ letra, items }) => (
              <section key={letra} id={`letra-${letra}`} className="scroll-mt-20" aria-labelledby={`titulo-letra-${letra}`}>
                <h2 id={`titulo-letra-${letra}`} className="border-b border-borde pb-1.5 font-mono text-xl font-semibold text-texto">
                  {letra}
                </h2>
                <dl className="mt-4 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      id={`termino-${item.id}`}
                      className="tarjeta flex flex-col justify-between gap-2"
                    >
                      <div>
                        <dt className="flex flex-wrap items-baseline justify-between gap-2">
                          <span className="text-base font-semibold text-texto">{item.termino}</span>
                          <span className="insignia">{etiquetaGrupo(item)}</span>
                        </dt>
                        <dd className="mt-2 text-sm leading-relaxed text-secundario">
                          <p>{item.definicion}</p>
                        </dd>
                      </div>
                      <p className="pt-1 text-sm">
                        <a href={item.leccion} className="enlace font-medium">
                          Ver en la lección
                        </a>
                      </p>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>
        ) : (
          <div className="estado-vacio">
            <p className="font-semibold text-texto">Sin coincidencias</p>
            <p className="mt-1 text-sm text-secundario">
              No hay términos que coincidan con esa búsqueda. Prueba con otra palabra o limpia los filtros.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
