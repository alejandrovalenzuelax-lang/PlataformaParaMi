import { useId, useState } from 'react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import {
  ESCENARIOS_CONFUSION,
  calcularMetricasConfusion,
  evaluarUmbral,
} from './logica';

export default function MatrizConfusion() {
  const idTitulo = useId();
  const idUmbral = useId();
  const reducirMovimiento = usarReducirMovimiento();

  const [escenarioIdx, setEscenarioIdx] = useState(0);
  const [umbral, setUmbral] = useState(0.5);

  const escenario = ESCENARIOS_CONFUSION[escenarioIdx];
  const conteos = evaluarUmbral(escenario.muestras, umbral);
  const metricas = calcularMetricasConfusion(conteos);

  return (
    <section
      aria-labelledby={idTitulo}
      className="my-6 rounded-lg border border-borde bg-superficie p-5 text-texto"
    >
      <header className="mb-4 border-b border-borde pb-3">
        <p className="text-xs font-medium uppercase tracking-wide text-secundario">
          Evaluación de clasificadores
        </p>
        <h3 id={idTitulo} className="mt-1 text-lg font-semibold text-texto">
          Matriz de confusión y umbral de decisión
        </h3>
      </header>

      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Escenarios de clasificación">
        {ESCENARIOS_CONFUSION.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={escenarioIdx === idx}
            onClick={() => setEscenarioIdx(idx)}
            className={[
              'min-h-toque rounded-md border px-3 py-1.5 text-xs font-medium',
              reducirMovimiento ? '' : 'transition-colors',
              escenarioIdx === idx
                ? 'border-acento bg-acento-suave text-texto'
                : 'border-borde bg-superficie-alt text-secundario hover:border-borde-fuerte',
            ].join(' ')}
          >
            {item.nombre}
          </button>
        ))}
      </div>

      <p className="mb-4 text-sm text-secundario">{escenario.descripcion}</p>

      <div className="mb-4">
        <label htmlFor={idUmbral} className="block text-sm font-medium text-texto">
          Umbral de clasificación positiva:{' '}
          <span className="font-mono text-acento">{umbral.toFixed(2)}</span>
        </label>
        <input
          id={idUmbral}
          type="range"
          min={0.1}
          max={0.9}
          step={0.05}
          value={umbral}
          onChange={(e) => setUmbral(Number(e.target.value))}
          className="mt-2 w-full accent-acento"
        />
        <div className="flex justify-between font-mono text-xs text-secundario">
          <span>0.10 (más exhaustivo)</span>
          <span>0.50</span>
          <span>0.90 (más estricto)</span>
        </div>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-label="Matriz de confusión 2 por 2"
        className="overflow-x-auto rounded-md border border-borde"
      >
        <table className="w-full border-collapse text-center text-sm">
          <thead>
            <tr className="border-b border-borde bg-superficie-alt">
              <th className="p-3 text-left text-xs font-semibold text-secundario">Real \ Predicho</th>
              <th className="p-3 text-xs font-semibold text-texto">Predicho: Positivo</th>
              <th className="p-3 text-xs font-semibold text-texto">Predicho: Negativo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-borde">
            <tr>
              <th className="bg-superficie-alt p-3 text-left text-xs font-semibold text-texto">
                Real: Positivo
              </th>
              <td className="bg-exito-suave p-3">
                <span className="block font-mono text-lg font-bold text-exito">{conteos.vp}</span>
                <span className="text-xs text-texto">Verdaderos positivos (VP)</span>
              </td>
              <td className="bg-error-suave p-3">
                <span className="block font-mono text-lg font-bold text-error">{conteos.fn}</span>
                <span className="text-xs text-texto">Falsos negativos (FN)</span>
              </td>
            </tr>
            <tr>
              <th className="bg-superficie-alt p-3 text-left text-xs font-semibold text-texto">
                Real: Negativo
              </th>
              <td className="bg-aviso-suave p-3">
                <span className="block font-mono text-lg font-bold text-aviso">{conteos.fp}</span>
                <span className="text-xs text-texto">Falsos positivos (FP)</span>
              </td>
              <td className="bg-exito-suave p-3">
                <span className="block font-mono text-lg font-bold text-exito">{conteos.vn}</span>
                <span className="text-xs text-texto">Verdaderos negativos (VN)</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <dl aria-live="polite" className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded border border-borde bg-superficie-alt p-3">
          <dt className="text-xs text-secundario">Exactitud (Accuracy)</dt>
          <dd className="mt-1 font-mono text-lg font-bold text-texto">{metricas.exactitud} %</dd>
        </div>
        <div className="rounded border border-borde bg-superficie-alt p-3">
          <dt className="text-xs text-secundario">Precisión (VP / (VP+FP))</dt>
          <dd className="mt-1 font-mono text-lg font-bold text-acento">{metricas.precision} %</dd>
        </div>
        <div className="rounded border border-borde bg-superficie-alt p-3">
          <dt className="text-xs text-secundario">Exhaustividad (Recall)</dt>
          <dd className="mt-1 font-mono text-lg font-bold text-exito">{metricas.exhaustividad} %</dd>
        </div>
        <div className="rounded border border-borde bg-superficie-alt p-3">
          <dt className="text-xs text-secundario">Puntaje F1</dt>
          <dd className="mt-1 font-mono text-lg font-bold text-texto">{metricas.f1} %</dd>
        </div>
      </dl>
    </section>
  );
}
