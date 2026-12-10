import { useId, useState } from 'react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import {
  ESCENARIOS_NUBE,
  FECHA_VERIFICACION_PRECIOS,
  evaluarCostosNube,
  formatearUsd,
  type ParametrosNube,
} from './logica';

const ESCENARIO_INICIAL = ESCENARIOS_NUBE[0];

export default function CalculadoraNube() {
  const idTitulo = useId();
  const idEscenario = useId();
  const idPeticiones = useId();
  const idDuracion = useId();
  const idMemoria = useId();
  const idBuilds = useId();
  const idMinutos = useId();
  const idPrivado = useId();
  const reducirMovimiento = usarReducirMovimiento();

  const [escenarioId, setEscenarioId] = useState(ESCENARIO_INICIAL.id);
  const [params, setParams] = useState<ParametrosNube>({ ...ESCENARIO_INICIAL.parametros });

  const resultados = evaluarCostosNube(params);

  const cargarEscenario = (id: string) => {
    const encontrado = ESCENARIOS_NUBE.find((e) => e.id === id);
    if (!encontrado) return;
    setEscenarioId(encontrado.id);
    setParams({ ...encontrado.parametros });
  };

  return (
    <section
      aria-labelledby={idTitulo}
      className="my-6 rounded-lg border border-borde bg-superficie p-5 text-texto"
    >
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-borde pb-3">
        <div>
          <p className="text-xs font-medium text-secundario">
            Comparador de niveles gratuitos · FP33
          </p>
          <h3 id={idTitulo} className="mt-1 text-lg font-semibold text-texto">
            Calculadora de costos de nube y cuotas gratuitas
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor={idEscenario} className="text-xs font-medium text-secundario">
            Escenario
          </label>
          <select
            id={idEscenario}
            value={escenarioId}
            onChange={(e) => cargarEscenario(e.target.value)}
            className="min-h-toque rounded-md border border-borde-fuerte bg-superficie-alt px-3 py-1.5 text-sm text-texto"
          >
            {ESCENARIOS_NUBE.map((esc) => (
              <option key={esc.id} value={esc.id}>
                {esc.nombre}
              </option>
            ))}
          </select>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label htmlFor={idPeticiones} className="block text-xs font-medium text-secundario">
            Peticiones dinámicas / mes
          </label>
          <input
            id={idPeticiones}
            type="number"
            min={0}
            step={50000}
            value={params.peticionesDinamicasMes}
            onChange={(e) =>
              setParams((p) => ({
                ...p,
                peticionesDinamicasMes: Math.max(0, Number(e.target.value) || 0),
              }))
            }
            className="mt-1 min-h-toque w-full rounded-md border border-borde-fuerte bg-superficie-alt px-3 py-1.5 font-mono text-sm text-texto tabular-nums"
          />
        </div>

        <div>
          <label htmlFor={idDuracion} className="block text-xs font-medium text-secundario">
            Duración promedio (ms)
          </label>
          <input
            id={idDuracion}
            type="number"
            min={10}
            max={10000}
            step={10}
            value={params.duracionMs}
            onChange={(e) =>
              setParams((p) => ({
                ...p,
                duracionMs: Math.max(10, Number(e.target.value) || 10),
              }))
            }
            className="mt-1 min-h-toque w-full rounded-md border border-borde-fuerte bg-superficie-alt px-3 py-1.5 font-mono text-sm text-texto tabular-nums"
          />
        </div>

        <div>
          <label htmlFor={idMemoria} className="block text-xs font-medium text-secundario">
            Memoria asignada
          </label>
          <select
            id={idMemoria}
            value={params.memoriaGb}
            onChange={(e) =>
              setParams((p) => ({ ...p, memoriaGb: Number(e.target.value) }))
            }
            className="mt-1 min-h-toque w-full rounded-md border border-borde-fuerte bg-superficie-alt px-3 py-1.5 font-mono text-sm text-texto"
          >
            <option value={0.128}>128 MB (0.128 GB)</option>
            <option value={0.256}>256 MB (0.256 GB)</option>
            <option value={0.512}>512 MB (0.512 GB)</option>
            <option value={1}>1 GB</option>
          </select>
        </div>

        <div>
          <label htmlFor={idBuilds} className="block text-xs font-medium text-secundario">
            Despliegues (builds) / mes
          </label>
          <input
            id={idBuilds}
            type="number"
            min={0}
            step={10}
            value={params.buildsMes}
            onChange={(e) =>
              setParams((p) => ({
                ...p,
                buildsMes: Math.max(0, Number(e.target.value) || 0),
              }))
            }
            className="mt-1 min-h-toque w-full rounded-md border border-borde-fuerte bg-superficie-alt px-3 py-1.5 font-mono text-sm text-texto tabular-nums"
          />
        </div>

        <div>
          <label htmlFor={idMinutos} className="block text-xs font-medium text-secundario">
            Minutos de CI Linux / mes
          </label>
          <input
            id={idMinutos}
            type="number"
            min={0}
            step={50}
            value={params.minutosCiMes}
            onChange={(e) =>
              setParams((p) => ({
                ...p,
                minutosCiMes: Math.max(0, Number(e.target.value) || 0),
              }))
            }
            className="mt-1 min-h-toque w-full rounded-md border border-borde-fuerte bg-superficie-alt px-3 py-1.5 font-mono text-sm text-texto tabular-nums"
          />
        </div>

        <div className="flex items-end">
          <label
            htmlFor={idPrivado}
            className="flex min-h-toque w-full cursor-pointer items-center gap-2 rounded-md border border-borde bg-superficie-alt px-3 py-1.5 text-sm text-texto"
          >
            <input
              id={idPrivado}
              type="checkbox"
              checked={params.repoPrivado}
              onChange={(e) =>
                setParams((p) => ({ ...p, repoPrivado: e.target.checked }))
              }
              className="h-4 w-4 accent-acento"
            />
            <span>Repositorio privado en GitHub</span>
          </label>
        </div>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2" aria-live="polite">
        {resultados.map((item) => {
          const anchoBarra = Math.min(100, Math.max(2, item.porcentajeGratisUsado));
          return (
            <article
              key={item.id}
              className={[
                'flex flex-col justify-between rounded-md border bg-superficie-alt p-4',
                reducirMovimiento ? '' : 'transition-colors',
                item.dentroDeGratis ? 'border-borde' : 'border-aviso',
              ].join(' ')}
            >
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-semibold text-texto">{item.nombre}</h4>
                    <p className="text-xs text-secundario">{item.categoria}</p>
                  </div>
                  <span
                    className={[
                      'rounded-sm px-2 py-0.5 font-mono text-xs font-semibold tabular-nums',
                      item.dentroDeGratis
                        ? 'bg-exito-suave text-exito'
                        : 'bg-aviso-suave text-aviso',
                    ].join(' ')}
                  >
                    {formatearUsd(item.costoEstimadoUsd)}/mes
                  </span>
                </div>

                <p className="mt-2 text-xs text-texto">{item.resumenLimite}</p>
                <p className="mt-1 text-xs text-secundario">{item.detalleCalculo}</p>

                <div className="mt-3">
                  <div className="flex justify-between text-xs text-secundario tabular-nums">
                    <span>Uso del nivel gratuito</span>
                    <span className="font-mono">{item.porcentajeGratisUsado}%</span>
                  </div>
                  <svg
                    viewBox="0 0 100 8"
                    className="mt-1 h-2 w-full"
                    role="img"
                    aria-label={`${item.nombre}: ${item.porcentajeGratisUsado}% del nivel gratuito usado`}
                  >
                    <rect x="0" y="0" width="100" height="8" rx="2" className="fill-superficie" />
                    <rect
                      x="0"
                      y="0"
                      width={anchoBarra}
                      height="8"
                      rx="2"
                      className={item.dentroDeGratis ? 'fill-exito' : 'fill-aviso'}
                    />
                  </svg>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-borde pt-2 text-xs text-texto-tenue">
                <span>Cifras verificadas el {item.fechaVerificacion}</span>
                <a
                  href={item.urlOficial}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-acento underline underline-offset-2"
                >
                  Precios oficiales ↗
                </a>
              </div>
            </article>
          );
        })}
      </div>

      <p className="mt-4 text-xs text-texto-tenue">
        Nota: los límites gratuitos pueden cambiar según el proveedor y la región. Todas las cuotas mostradas fueron verificadas el{' '}
        <span className="font-mono">{FECHA_VERIFICACION_PRECIOS}</span> contra las páginas oficiales enlazadas arriba.
      </p>
    </section>
  );
}
