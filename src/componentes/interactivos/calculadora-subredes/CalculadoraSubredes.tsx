import { useId, useState } from 'react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import { EJEMPLOS_SUBRED, calcularSubred } from './logica';

export default function CalculadoraSubredes() {
  const idTitulo = useId();
  const idIp = useId();
  const idPrefijo = useId();
  const reducirMovimiento = usarReducirMovimiento();
  const [ip, setIp] = useState('192.168.1.42');
  const [prefijo, setPrefijo] = useState(24);

  const resultado = calcularSubred(ip, prefijo);

  return (
    <section
      aria-labelledby={idTitulo}
      className="my-6 rounded-lg border border-borde bg-superficie p-5 text-texto"
    >
      <header className="mb-4 border-b border-borde pb-3">
        <p className="text-xs font-medium uppercase tracking-wide text-secundario">
          Interactivo de redes IPv4
        </p>
        <h3 id={idTitulo} className="mt-1 text-lg font-semibold text-texto">
          Calculadora de subredes CIDR
        </h3>
      </header>

      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Ejemplos rápidos de subred">
        {EJEMPLOS_SUBRED.map((ej) => (
          <button
            key={ej.etiqueta}
            type="button"
            onClick={() => {
              setIp(ej.ip);
              setPrefijo(ej.prefijo);
            }}
            className={[
              'min-h-toque rounded-md border border-borde bg-superficie-alt px-3 py-1.5 text-xs font-medium text-texto hover:border-acento',
              reducirMovimiento ? '' : 'transition-colors',
            ].join(' ')}
          >
            {ej.etiqueta}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={idIp} className="block text-sm font-medium text-texto">
            Dirección IPv4
          </label>
          <input
            id={idIp}
            type="text"
            value={ip}
            onChange={(e) => setIp(e.target.value)}
            className="mt-1.5 min-h-toque w-full rounded-md border border-borde bg-superficie-alt px-3 py-2 font-mono text-sm text-texto"
          />
        </div>

        <div>
          <label htmlFor={idPrefijo} className="block text-sm font-medium text-texto">
            Prefijo CIDR: <span className="font-mono text-acento">/{prefijo}</span>
          </label>
          <input
            id={idPrefijo}
            type="range"
            min={8}
            max={32}
            value={prefijo}
            onChange={(e) => setPrefijo(Number(e.target.value))}
            className="mt-3 w-full accent-acento"
          />
          <div className="flex justify-between font-mono text-xs text-secundario">
            <span>/8</span>
            <span>/16</span>
            <span>/24</span>
            <span>/32</span>
          </div>
        </div>
      </div>

      <div aria-live="polite" className="mt-4">
        {resultado.ok ? (
          <div className="space-y-3">
            <dl className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded border border-borde bg-superficie-alt p-3">
                <dt className="text-xs text-secundario">Máscara de subred</dt>
                <dd className="mt-1 font-mono font-semibold text-texto">{resultado.mascara}</dd>
              </div>
              <div className="rounded border border-borde bg-superficie-alt p-3">
                <dt className="text-xs text-secundario">Dirección de red</dt>
                <dd className="mt-1 font-mono font-semibold text-acento">{resultado.red}/{resultado.prefijo}</dd>
              </div>
              <div className="rounded border border-borde bg-superficie-alt p-3">
                <dt className="text-xs text-secundario">Difusión (Broadcast)</dt>
                <dd className="mt-1 font-mono font-semibold text-texto">{resultado.difusion}</dd>
              </div>
              <div className="rounded border border-borde bg-superficie-alt p-3">
                <dt className="text-xs text-secundario">Rango de hosts usables</dt>
                <dd className="mt-1 font-mono text-xs font-semibold text-texto">
                  {resultado.primerHost} – {resultado.ultimoHost}
                </dd>
              </div>
              <div className="rounded border border-borde bg-superficie-alt p-3">
                <dt className="text-xs text-secundario">Total de hosts usables</dt>
                <dd className="mt-1 font-mono font-semibold text-exito">
                  {resultado.hostsUsables.toLocaleString('es-MX')}
                </dd>
              </div>
            </dl>

            <div className="rounded border border-borde bg-superficie-alt p-3 font-mono text-xs">
              <p className="text-secundario">
                <strong className="font-sans text-texto">IP en binario:</strong> {resultado.ipBinario}
              </p>
              <p className="mt-1 text-secundario">
                <strong className="font-sans text-texto">Máscara (1=red, 0=host):</strong> {resultado.mascaraBinario}
              </p>
            </div>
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
