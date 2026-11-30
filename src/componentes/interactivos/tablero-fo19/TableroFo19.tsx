import { useState } from 'react';
import { indicadoresCenso, resumirCenso, type IndicadorCenso } from '../../../lib/fo19';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import censo from './censo-aguascalientes-2020.json';
import './tablero.css';

const entero = new Intl.NumberFormat('es-MX');
const razon = new Intl.NumberFormat('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function TableroFo19() {
  const [indicador, setIndicador] = useState<IndicadorCenso>('poblacion');
  const [clave, setClave] = useState('');
  const reducir = usarReducirMovimiento();
  const { filas, total } = resumirCenso(censo.municipios, indicador, clave || undefined);
  const maximo = resumirCenso(censo.municipios, indicador).filas[0]?.valor || 1;
  const formato = indicador === 'habitantesPorVivienda' ? razon : entero;
  const formatear = (valor: number | null) => valor === null ? 'Sin dato' : formato.format(valor);
  const territorio = clave ? filas[0]?.municipio : 'Estado de Aguascalientes';

  return (
    <section aria-label="Tablero censal de Aguascalientes" data-movimiento-reducido={reducir}
      className="my-6 min-w-0 rounded-lg border border-borde bg-superficie p-4">
      <p className="m-0 font-semibold">Aguascalientes · Censo {censo.anio}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="grid min-w-0 gap-1 text-sm font-semibold">
          Indicador
          <select className="min-h-toque w-full rounded-control border border-borde-fuerte bg-fondo p-2"
            value={indicador} onChange={(evento) => setIndicador(evento.currentTarget.value as IndicadorCenso)}>
            {Object.entries(indicadoresCenso).map(([valor, nombre]) =>
              <option key={valor} value={valor}>{nombre}</option>
            )}
          </select>
        </label>
        <label className="grid min-w-0 gap-1 text-sm font-semibold">
          Municipio
          <select className="min-h-toque w-full rounded-control border border-borde-fuerte bg-fondo p-2"
            value={clave} onChange={(evento) => setClave(evento.currentTarget.value)}>
            <option value="">Todos los municipios</option>
            {censo.municipios.map(({ clave, municipio }) =>
              <option key={clave} value={clave}>{municipio}</option>
            )}
          </select>
        </label>
      </div>
      <div role="status" className="mt-4 rounded-control bg-superficie-alt p-3">
        <p className="m-0 text-sm text-secundario">{territorio} · {indicadoresCenso[indicador]}</p>
        <p className="m-0 font-mono text-xl font-semibold tabular-nums">{formatear(total)}</p>
      </div>
      <ol key={indicador + clave} className={`m-0 list-none divide-y divide-borde p-0 ${reducir ? '' : 'tablero-fo19-entrada'}`}>
        {filas.map(({ clave, municipio, valor }) => (
          <li key={clave} className="grid gap-1 py-2">
            <div className="flex justify-between gap-2 text-sm">
              <span>{municipio}</span>
              <span className="font-mono tabular-nums">{formatear(valor)}</span>
            </div>
            {valor !== null && <progress aria-hidden="true" max={maximo} value={valor} className="tablero-fo19-barra" />}
          </li>
        ))}
      </ol>
      <p className="mb-0 mt-3 text-sm text-secundario">
        Las barras parten de cero y conservan la escala estatal al filtrar. Cada valor representa un solo corte censal.
      </p>
      <p className="mb-0 mt-2 text-sm text-secundario">
        Fuente: <a href={censo.url} className="text-acento underline">{censo.fuente} (ZIP)</a>.
        {' '}Descarga: <time dateTime={censo.descargadoEl}>{censo.descargadoEl}</time>.
      </p>
    </section>
  );
}
