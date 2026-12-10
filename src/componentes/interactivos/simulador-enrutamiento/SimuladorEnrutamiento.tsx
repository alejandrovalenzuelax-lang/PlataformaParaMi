import { useId, useState } from 'react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import { IPS_EJEMPLO, resolverRuta, TABLA_RUTAS_EJEMPLO } from './logica';

export default function SimuladorEnrutamiento() {
  const id = useId();
  const reducirMovimiento = usarReducirMovimiento();
  const [ip, setIp] = useState('10.20.30.45');

  const resultado = resolverRuta(ip, TABLA_RUTAS_EJEMPLO);
  const idsCoinciden = new Set(resultado.coincidencias.map((r) => r.id));
  const claseTransicion = reducirMovimiento ? '' : 'transition-colors duration-150';

  return (
    <section
      aria-label="Simulador de enrutamiento con tabla de rutas"
      className="my-6 rounded-xl border border-borde bg-superficie p-4 sm:p-5"
    >
      <h3 className="text-lg font-semibold text-texto">Simulador de tabla de rutas (prefijo más largo)</h3>
      <p className="mt-1 text-sm text-secundario">
        Prueba distintas direcciones IPv4 de destino y observa qué entradas coinciden y por qué el enrutador siempre escoge la máscara más específica (<em>longest prefix match</em>).
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {IPS_EJEMPLO.map((item) => (
          <button
            key={item.ip}
            type="button"
            onClick={() => setIp(item.ip)}
            className={`min-h-toque rounded-control border px-3 font-mono text-xs font-medium ${claseTransicion} ${
              ip.trim() === item.ip
                ? 'border-acento bg-acento-suave text-acento'
                : 'border-borde bg-fondo text-texto hover:bg-superficie-alt'
            }`}
          >
            {item.ip}
          </button>
        ))}
      </div>

      <div className="mt-4">
        <label htmlFor={`${id}-ip`} className="block text-sm font-medium text-texto">
          Dirección IPv4 de destino del paquete
        </label>
        <input
          id={`${id}-ip`}
          type="text"
          value={ip}
          maxLength={20}
          spellCheck={false}
          onChange={(e) => setIp(e.target.value)}
          className="mt-1 min-h-toque w-full max-w-xs rounded-control border border-borde bg-fondo px-3 font-mono text-sm text-texto"
        />
      </div>

      <div aria-live="polite" className="mt-4">
        {!resultado.valida ? (
          <p className="rounded-control border border-aviso bg-aviso-suave p-3 text-sm text-texto">
            {resultado.error}
          </p>
        ) : resultado.ganadora ? (
          <div className="rounded-control border border-acento bg-acento-suave p-3 text-sm text-texto">
            <p className="font-semibold">
              Ruta elegida: <span className="font-mono">{resultado.ganadora.destino}/{resultado.ganadora.prefijo}</span> →{' '}
              {resultado.ganadora.interfaz}
            </p>
            <p className="mt-1 text-xs text-secundario">
              Siguiente salto: <span className="font-mono text-texto">{resultado.ganadora.siguienteSalto}</span> · Coincidieron{' '}
              {resultado.coincidencias.length} {resultado.coincidencias.length === 1 ? 'entrada' : 'entradas'}; ganó la máscara más larga (/{resultado.ganadora.prefijo}).
            </p>
          </div>
        ) : null}
      </div>

      <div tabIndex={0} role="region" aria-label="Tabla de rutas IPv4" className="mt-4 overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-borde text-secundario">
              <th className="px-2 py-2">Destino / Prefijo</th>
              <th className="px-2 py-2">Siguiente salto</th>
              <th className="px-2 py-2">Interfaz</th>
              <th className="px-2 py-2">Estado</th>
            </tr>
          </thead>
          <tbody>
            {TABLA_RUTAS_EJEMPLO.map((ruta) => {
              const esGanadora = resultado.ganadora?.id === ruta.id;
              const coincide = idsCoinciden.has(ruta.id);
              return (
                <tr
                  key={ruta.id}
                  className={`border-b border-borde/60 ${
                    esGanadora ? 'bg-acento-suave font-semibold text-texto' : 'text-texto'
                  }`}
                >
                  <td className="px-2 py-2 font-mono">{ruta.destino}/{ruta.prefijo}</td>
                  <td className="px-2 py-2 font-mono text-xs">{ruta.siguienteSalto}</td>
                  <td className="px-2 py-2">{ruta.interfaz}</td>
                  <td className="px-2 py-2 text-xs">
                    {esGanadora ? 'Ganadora' : coincide ? 'Coincide (menor prefijo)' : 'No coincide'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
