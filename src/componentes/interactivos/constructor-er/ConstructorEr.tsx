import { useMemo, useState } from 'react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import { ESCENARIOS_ER, proponerTablasRelacionales } from './logica';
import type { Cardinalidad } from './logica';

export function ConstructorEr() {
  const reducirMovimiento = usarReducirMovimiento();
  const [indiceEscenario, setIndiceEscenario] = useState(0);
  const [cardinalidad, setCardinalidad] = useState<Cardinalidad>(ESCENARIOS_ER[0].cardinalidadSugerida);

  const escenario = ESCENARIOS_ER[indiceEscenario];
  const propuesta = useMemo(
    () => proponerTablasRelacionales(escenario, cardinalidad),
    [escenario, cardinalidad],
  );

  const cambiarEscenario = (idx: number) => {
    setIndiceEscenario(idx);
    setCardinalidad(ESCENARIOS_ER[idx].cardinalidadSugerida);
  };

  const [ladoIzq, ladoDer] = cardinalidad.split(':');
  const transicion = reducirMovimiento ? '' : 'transition-opacity duration-150';

  return (
    <section
      className={`my-6 grid gap-4 rounded-control border border-borde bg-superficie p-5 ${transicion}`}
      aria-labelledby="titulo-constructor-er"
    >
      <div>
        <h3 id="titulo-constructor-er" className="text-lg font-semibold">
          Constructor Entidad-Relación → tablas relacionales
        </h3>
        <p className="mt-1 text-sm text-secundario">
          Elige un par de entidades y cambia la cardinalidad (1:1, 1:N, N:M) para ver cómo cambia el paso a tablas y llaves foráneas.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Seleccionar escenario de entidades">
        {ESCENARIOS_ER.map((esc, idx) => (
          <button
            key={esc.id}
            type="button"
            aria-pressed={idx === indiceEscenario}
            onClick={() => cambiarEscenario(idx)}
            className="min-h-toque rounded-control border border-borde bg-fondo px-3 py-2 text-sm font-medium aria-pressed:border-acento aria-pressed:bg-seleccion aria-pressed:text-acento"
          >
            {esc.entidadA} — {esc.entidadB}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Elegir cardinalidad">
        <span className="text-sm font-semibold">Cardinalidad:</span>
        {(['1:1', '1:N', 'N:M'] as const).map((card) => (
          <button
            key={card}
            type="button"
            aria-pressed={cardinalidad === card}
            onClick={() => setCardinalidad(card)}
            className="min-h-toque rounded-control border border-borde bg-fondo px-4 py-2 font-mono text-sm font-semibold aria-pressed:border-acento aria-pressed:bg-seleccion aria-pressed:text-acento"
          >
            {card}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Diagrama entidad relación">
        <svg
          viewBox="0 0 600 120"
          role="img"
          aria-label={`Diagrama ER: ${escenario.entidadA} ${ladoIzq} ${escenario.relacion} ${ladoDer} ${escenario.entidadB}`}
          className="h-auto min-w-[460px] w-full"
        >
          <line x1={160} y1={60} x2={245} y2={60} stroke="var(--color-acento)" strokeWidth={2} />
          <line x1={355} y1={60} x2={440} y2={60} stroke="var(--color-acento)" strokeWidth={2} />

          <rect x={20} y={32} width={140} height={56} rx={6} fill="var(--color-seleccion)" stroke="var(--color-acento)" strokeWidth={1.5} />
          <text x={90} y={64} textAnchor="middle" fill="var(--color-texto)" className="text-sm font-semibold">
            {escenario.entidadA}
          </text>

          <polygon points="300,24 355,60 300,96 245,60" fill="var(--color-fondo)" stroke="var(--color-acento)" strokeWidth={1.5} />
          <text x={300} y={64} textAnchor="middle" fill="var(--color-texto)" className="text-xs font-semibold">
            {escenario.relacion}
          </text>

          <rect x={440} y={32} width={140} height={56} rx={6} fill="var(--color-seleccion)" stroke="var(--color-acento)" strokeWidth={1.5} />
          <text x={510} y={64} textAnchor="middle" fill="var(--color-texto)" className="text-sm font-semibold">
            {escenario.entidadB}
          </text>

          <text x={200} y={48} textAnchor="middle" fill="var(--color-acento)" className="text-xs font-semibold">
            {ladoIzq}
          </text>
          <text x={400} y={48} textAnchor="middle" fill="var(--color-acento)" className="text-xs font-semibold">
            {ladoDer}
          </text>
        </svg>
      </div>

      <p role="status" className="rounded-control bg-seleccion p-3 text-sm text-acento">
        {propuesta.regla}
      </p>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {propuesta.tablas.map((t) => (
          <div key={t.nombre} className="rounded-control border border-borde bg-fondo p-3">
            <p className="font-mono text-sm font-semibold">{t.nombre}</p>
            <ul className="mt-2 list-disc space-y-1 ps-5 font-mono text-xs">
              {t.columnas.map((col) => (
                <li key={col}>{col}</li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-secundario">{t.nota}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
