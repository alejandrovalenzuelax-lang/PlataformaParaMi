import { useId, useMemo, useState } from 'react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import {
  CSV_INEGI_AGS_2020,
  METADATOS_FUENTE,
  agruparDatos,
  formatearNumeroDatos,
  generarCodigoPandas,
  parsearCsvInegi,
  type ColumnaAgrupacion,
  type ColumnaMetrica,
  type DireccionOrden,
  type OperacionAgregacion,
} from './logica';

const ETIQUETA_METRICA: Record<ColumnaMetrica, string> = {
  poblacion: 'Población total',
  viviendas_habitadas: 'Viviendas habitadas',
  ocupantes_por_vivienda: 'Habitantes por vivienda',
};

const ETIQUETA_OP: Record<OperacionAgregacion, string> = {
  sum: 'Suma (sum)',
  mean: 'Promedio (mean)',
  min: 'Mínimo (min)',
  max: 'Máximo (max)',
  count: 'Conteo (count)',
};

export default function AgrupadorDatos() {
  const idTitulo = useId();
  const idGrupo = useId();
  const idMetrica = useId();
  const idOp = useId();
  const idFiltro = useId();
  const reducirMovimiento = usarReducirMovimiento();

  const filasBase = useMemo(() => parsearCsvInegi(CSV_INEGI_AGS_2020), []);

  const [agruparPor, setAgruparPor] = useState<ColumnaAgrupacion>('rango_poblacion');
  const [metrica, setMetrica] = useState<ColumnaMetrica>('poblacion');
  const [operacion, setOperacion] = useState<OperacionAgregacion>('sum');
  const [orden, setOrden] = useState<DireccionOrden>('desc');
  const [filtroPoblacionMin, setFiltroPoblacionMin] = useState<number>(0);

  const opciones = {
    filtroPoblacionMin,
    agruparPor,
    metrica,
    operacion,
    orden,
  };

  const { filasFiltradas, grupos } = useMemo(
    () => agruparDatos(filasBase, opciones),
    [filasBase, filtroPoblacionMin, agruparPor, metrica, operacion, orden],
  );

  const codigoPandas = useMemo(
    () => generarCodigoPandas(opciones),
    [filtroPoblacionMin, agruparPor, metrica, operacion, orden],
  );

  const maxValor = Math.max(1, ...grupos.map((g) => g.valor));
  const decimales =
    operacion === 'count' ? 0 : metrica === 'ocupantes_por_vivienda' || operacion === 'mean' ? 2 : 0;

  return (
    <section
      aria-labelledby={idTitulo}
      className="my-6 rounded-lg border border-borde bg-superficie p-5 text-texto"
    >
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-borde pb-3">
        <div>
          <p className="text-xs font-medium text-secundario">
            Explorador estilo pandas · FO20
          </p>
          <h3 id={idTitulo} className="mt-1 text-lg font-semibold text-texto">
            Agrupador de datos sobre el Censo 2020 (INEGI)
          </h3>
        </div>
        <button
          type="button"
          onClick={() => {
            setAgruparPor('rango_poblacion');
            setMetrica('poblacion');
            setOperacion('sum');
            setOrden('desc');
            setFiltroPoblacionMin(0);
          }}
          className={[
            'min-h-toque rounded-md border border-borde bg-superficie-alt px-3 py-1.5 text-sm font-medium text-texto hover:border-borde-fuerte',
            reducirMovimiento ? '' : 'transition-colors',
          ].join(' ')}
        >
          Reiniciar consulta
        </button>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor={idGrupo} className="block text-xs font-medium text-secundario">
            Agrupar por (<code className="font-mono">groupby</code>)
          </label>
          <select
            id={idGrupo}
            value={agruparPor}
            onChange={(e) => setAgruparPor(e.target.value as ColumnaAgrupacion)}
            className="mt-1 min-h-toque w-full rounded-md border border-borde-fuerte bg-superficie-alt px-3 py-1.5 text-sm text-texto"
          >
            <option value="rango_poblacion">Rango de población</option>
            <option value="nivel_ocupacion">Nivel de ocupación por vivienda</option>
          </select>
        </div>

        <div>
          <label htmlFor={idMetrica} className="block text-xs font-medium text-secundario">
            Columna numérica
          </label>
          <select
            id={idMetrica}
            value={metrica}
            onChange={(e) => setMetrica(e.target.value as ColumnaMetrica)}
            className="mt-1 min-h-toque w-full rounded-md border border-borde-fuerte bg-superficie-alt px-3 py-1.5 text-sm text-texto"
          >
            <option value="poblacion">Población</option>
            <option value="viviendas_habitadas">Viviendas habitadas</option>
            <option value="ocupantes_por_vivienda">Habitantes por vivienda</option>
          </select>
        </div>

        <div>
          <label htmlFor={idOp} className="block text-xs font-medium text-secundario">
            Agregación (<code className="font-mono">agg</code>)
          </label>
          <select
            id={idOp}
            value={operacion}
            onChange={(e) => setOperacion(e.target.value as OperacionAgregacion)}
            className="mt-1 min-h-toque w-full rounded-md border border-borde-fuerte bg-superficie-alt px-3 py-1.5 text-sm text-texto"
          >
            {(Object.keys(ETIQUETA_OP) as OperacionAgregacion[]).map((op) => (
              <option key={op} value={op}>
                {ETIQUETA_OP[op]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={idFiltro} className="block text-xs font-medium text-secundario">
            Filtro población ≥
          </label>
          <select
            id={idFiltro}
            value={filtroPoblacionMin}
            onChange={(e) => setFiltroPoblacionMin(Number(e.target.value))}
            className="mt-1 min-h-toque w-full rounded-md border border-borde-fuerte bg-superficie-alt px-3 py-1.5 font-mono text-sm text-texto"
          >
            <option value={0}>0 (todos los municipios)</option>
            <option value={20000}>20,000 habitantes</option>
            <option value={50000}>50,000 habitantes</option>
            <option value={100000}>100,000 habitantes</option>
          </select>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-secundario tabular-nums">
          Filas incluidas tras el filtro: <strong className="text-texto">{filasFiltradas.length}</strong> de{' '}
          {filasBase.length} municipios.
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-pressed={orden === 'desc'}
            onClick={() => setOrden('desc')}
            className={[
              'min-h-toque rounded-md border px-3 py-1 text-xs font-medium',
              orden === 'desc'
                ? 'border-acento bg-acento-suave text-texto'
                : 'border-borde bg-superficie-alt text-secundario',
            ].join(' ')}
          >
            Mayor a menor
          </button>
          <button
            type="button"
            aria-pressed={orden === 'asc'}
            onClick={() => setOrden('asc')}
            className={[
              'min-h-toque rounded-md border px-3 py-1 text-xs font-medium',
              orden === 'asc'
                ? 'border-acento bg-acento-suave text-texto'
                : 'border-borde bg-superficie-alt text-secundario',
            ].join(' ')}
          >
            Menor a mayor
          </button>
        </div>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-label="Tabla de resultados agrupados"
        className="mt-4 overflow-x-auto rounded-md border border-borde"
      >
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-superficie-alt text-xs text-secundario">
            <tr>
              <th className="border-b border-borde px-3 py-2 font-semibold">Grupo</th>
              <th className="border-b border-borde px-3 py-2 font-semibold">Municipios</th>
              <th className="border-b border-borde px-3 py-2 text-right font-semibold">
                {ETIQUETA_METRICA[metrica]} ({operacion})
              </th>
              <th className="border-b border-borde px-3 py-2 font-semibold">Proporción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-borde bg-superficie tabular-nums">
            {grupos.map((fila) => {
              const anchoBarra = Math.max(4, Math.round((fila.valor / maxValor) * 120));
              return (
                <tr key={fila.grupo}>
                  <td className="px-3 py-2 font-medium text-texto">{fila.grupo}</td>
                  <td className="px-3 py-2 text-xs text-secundario">
                    {fila.conteo} ({fila.municipios.join(', ')})
                  </td>
                  <td className="px-3 py-2 text-right font-mono font-semibold text-texto">
                    {formatearNumeroDatos(fila.valor, decimales)}
                  </td>
                  <td className="px-3 py-2">
                    <svg
                      viewBox="0 0 124 14"
                      width="124"
                      height="14"
                      role="img"
                      aria-label={`Barra de ${fila.grupo}: ${formatearNumeroDatos(fila.valor, decimales)}`}
                      className="block"
                    >
                      <rect x="0" y="2" width="120" height="10" rx="2" className="fill-superficie-alt" />
                      <rect x="0" y="2" width={anchoBarra} height="10" rx="2" className="fill-acento" />
                    </svg>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-4 rounded-md border border-borde bg-superficie-alt p-3">
        <p className="text-xs font-semibold text-secundario">Equivalente en Python con pandas</p>
        <pre tabIndex={0} className="mt-2 overflow-x-auto font-mono text-xs text-texto">
          <code>{codigoPandas}</code>
        </pre>
      </div>

      <footer className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-borde pt-3 text-xs text-texto-tenue">
        <p aria-live="polite">
          Fuente:{' '}
          <a
            href={METADATOS_FUENTE.urlOficial}
            target="_blank"
            rel="noopener noreferrer"
            className="text-acento underline underline-offset-2"
          >
            {METADATOS_FUENTE.titulo}
          </a>{' '}
          (consultado el {METADATOS_FUENTE.fechaDescarga}).
        </p>
        <a
          href={METADATOS_FUENTE.archivoRepo}
          download
          className="font-mono text-acento underline underline-offset-2"
        >
          Descargar CSV
        </a>
      </footer>
    </section>
  );
}
