import { useMemo, useState } from 'react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import { calcularEnvio, evaluarCoberturaCasos, PARTICIONES, VALORES_LIMITE } from './logica';

const SUGERENCIAS = [-1, 0, 250, 499, 500, 999, 1000, 1500];

export function DisenadorCasosPrueba() {
  const reducirMovimiento = usarReducirMovimiento();
  const [entrada, setEntrada] = useState('250');
  const [casos, setCasos] = useState<number[]>([250]);
  const [mensaje, setMensaje] = useState('Agrega casos para cubrir las 4 particiones y los 6 valores límite.');

  const resultados = useMemo(() => casos.map((m) => calcularEnvio(m)), [casos]);
  const cobertura = useMemo(() => evaluarCoberturaCasos(casos), [casos]);

  const agregarMonto = (valor: number) => {
    if (!Number.isFinite(valor)) {
      setMensaje('Escribe un número válido.');
      return;
    }
    if (casos.includes(valor)) {
      setMensaje(`El caso monto = ${valor} ya está en tu suite.`);
      return;
    }
    setCasos((prev) => [...prev, valor]);
    const res = calcularEnvio(valor);
    setMensaje(
      res.valido
        ? `Agregado monto = ${valor} → envío $${res.envio} (${res.etiquetaParticion}).`
        : `Agregado monto = ${valor} → entrada rechazada (${res.etiquetaParticion}).`,
    );
  };

  const eliminarMonto = (valor: number) => {
    setCasos((prev) => prev.filter((x) => x !== valor));
    setMensaje(`Eliminado el caso monto = ${valor}.`);
  };

  const transicion = reducirMovimiento ? '' : 'transition-opacity duration-150';

  return (
    <section
      className={`my-6 grid gap-4 rounded-control border border-borde bg-superficie p-5 ${transicion}`}
      aria-labelledby="titulo-casos-prueba"
    >
      <div>
        <h3 id="titulo-casos-prueba" className="text-lg font-semibold">
          Diseñador de casos de prueba: particiones y valores límite
        </h3>
        <p className="mt-1 text-sm text-secundario">
          Función bajo prueba: <code>calcularEnvio(monto)</code>. Rechaza negativos; cobra $99 entre 0 y 499; $49 entre 500 y 999; y $0 desde 1000.
        </p>
      </div>

      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          agregarMonto(Number(entrada));
        }}
      >
        <label className="grid gap-1 text-sm">
          <span className="font-semibold">Monto a probar (MXN)</span>
          <input
            type="number"
            value={entrada}
            onChange={(e) => setEntrada(e.target.value)}
            className="min-h-toque w-40 rounded-control border border-borde bg-fondo px-3 py-2"
          />
        </label>
        <button
          type="submit"
          className="min-h-toque rounded-control border border-acento bg-seleccion px-4 py-2 font-semibold text-acento"
        >
          Agregar caso
        </button>
        <button
          type="button"
          onClick={() => {
            setCasos([]);
            setMensaje('Suite reiniciada. Agrega nuevos casos.');
          }}
          className="min-h-toque rounded-control border border-borde px-4 py-2 text-sm"
        >
          Limpiar
        </button>
      </form>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Valores rápidos sugeridos">
        {SUGERENCIAS.map((val) => (
          <button
            key={val}
            type="button"
            onClick={() => agregarMonto(val)}
            className="min-h-toque rounded-control border border-borde bg-fondo px-3 py-1 font-mono text-sm hover:border-acento"
          >
            {val}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-control border border-borde bg-fondo p-3">
          <p className="text-sm font-semibold">Particiones de equivalencia ({cobertura.porcentajeParticiones} %)</p>
          <ul className="mt-2 grid gap-1 text-sm">
            {PARTICIONES.map((p) => {
              const cubierta = cobertura.particionesCubiertas.includes(p.id);
              return (
                <li key={p.id} className="flex items-center justify-between gap-2">
                  <span>{p.nombre}</span>
                  <span className={cubierta ? 'font-semibold text-acento' : 'text-secundario'}>
                    {cubierta ? 'Cubierta' : 'Falta'}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="rounded-control border border-borde bg-fondo p-3">
          <p className="text-sm font-semibold">Valores límite clave ({cobertura.porcentajeLimites} %)</p>
          <ul className="mt-2 flex flex-wrap gap-2 text-sm">
            {VALORES_LIMITE.map((lim) => {
              const cubierto = cobertura.limitesCubiertos.includes(lim);
              return (
                <li
                  key={lim}
                  className={
                    cubierto
                      ? 'rounded-control border border-acento bg-seleccion px-2 py-1 font-mono font-semibold text-acento'
                      : 'rounded-control border border-borde px-2 py-1 font-mono text-secundario'
                  }
                >
                  {lim}: {cubierto ? 'OK' : '—'}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {resultados.length > 0 && (
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Tabla de casos de prueba agregados">
          <table className="w-full border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-borde">
                <th className="py-2 pe-3 font-semibold">Entrada</th>
                <th className="py-2 pe-3 font-semibold">Resultado esperado</th>
                <th className="py-2 pe-3 font-semibold">Partición</th>
                <th className="py-2 font-semibold">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borde">
              {resultados.map((r) => (
                <tr key={r.monto}>
                  <td className="py-2 pe-3 font-mono">{r.monto}</td>
                  <td className="py-2 pe-3">{r.valido ? `$${r.envio} MXN` : 'Error de validación'}</td>
                  <td className="py-2 pe-3 text-secundario">{r.etiquetaParticion}</td>
                  <td className="py-2">
                    <button
                      type="button"
                      onClick={() => eliminarMonto(r.monto)}
                      className="text-acento underline underline-offset-4"
                    >
                      Quitar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p role="status" className="text-sm text-secundario">
        {cobertura.completo
          ? 'Suite completa: cubriste las 4 particiones de equivalencia y los 6 valores límite clave.'
          : mensaje}
      </p>
    </section>
  );
}
