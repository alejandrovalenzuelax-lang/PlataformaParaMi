import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import {
  accederMemoria,
  calcularTasaAcierto,
  crearCache,
  SECUENCIAS_CACHE,
  type PoliticaMapeo,
} from './logica';

gsap.registerPlugin(useGSAP);

export function SimuladorCache() {
  const [politica, setPolitica] = useState<PoliticaMapeo>('directo');
  const [estado, setEstado] = useState(() => crearCache(4, 'directo'));
  const [direccionEntrada, setDireccionEntrada] = useState('4');
  const [secuenciaId, setSecuenciaId] = useState(SECUENCIAS_CACHE[1].id);
  const [indiceSecuencia, setIndiceSecuencia] = useState(0);

  const reducirMovimiento = usarReducirMovimiento();
  const contenedorRef = useRef<HTMLDivElement>(null);

  const secuenciaActual = SECUENCIAS_CACHE.find((s) => s.id === secuenciaId) ?? SECUENCIAS_CACHE[0];
  const ultimoEvento = estado.historial[0] ?? null;
  const tasa = calcularTasaAcierto(estado);

  useGSAP(
    () => {
      if (reducirMovimiento || !ultimoEvento) return;
      gsap.fromTo(
        '[data-ultimo-evento]',
        { scale: 0.96, opacity: 0.5 },
        { scale: 1, opacity: 1, duration: 0.22, ease: 'power2.out' },
      );
    },
    { scope: contenedorRef, dependencies: [estado.reloj, reducirMovimiento] },
  );

  const cambiarPolitica = (nueva: PoliticaMapeo) => {
    setPolitica(nueva);
    setEstado(crearCache(4, nueva));
    setIndiceSecuencia(0);
  };

  const reiniciar = () => {
    setEstado(crearCache(4, politica));
    setIndiceSecuencia(0);
  };

  const ejecutarDireccionManual = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const num = Number.parseInt(direccionEntrada, 10);
    if (Number.isNaN(num)) return;
    setEstado((prev) => accederMemoria(prev, num));
  };

  const ejecutarSiguienteDeSecuencia = () => {
    const dir = secuenciaActual.direcciones[indiceSecuencia % secuenciaActual.direcciones.length];
    setEstado((prev) => accederMemoria(prev, dir));
    setIndiceSecuencia((i) => i + 1);
  };

  return (
    <section
      ref={contenedorRef}
      aria-label="Simulador de memoria caché"
      className="rounded-xl border border-borde bg-superficie p-4 sm:p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-borde pb-3">
        <div>
          <h3 className="text-lg font-semibold text-texto">Simulador de caché (4 líneas)</h3>
          <p className="text-sm text-secundario">
            Compara mapeo directo contra asociativo de 2 vías (LRU) y observa aciertos y fallos.
          </p>
        </div>
        <button
          type="button"
          onClick={reiniciar}
          className="min-h-toque rounded-control border border-borde bg-fondo px-3 text-sm font-medium text-texto hover:bg-seleccion"
        >
          Vaciar caché
        </button>
      </div>

      {/* Política y métricas */}
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Tipo de mapeo de caché">
          {(
            [
              ['directo', 'Mapeo directo (1 vía)'],
              ['asociativo-2', 'Asociativo 2 vías (LRU)'],
            ] as const
          ).map(([id, etiqueta]) => (
            <button
              key={id}
              type="button"
              aria-pressed={politica === id}
              onClick={() => cambiarPolitica(id)}
              className={`min-h-toque rounded-control border px-3 text-xs font-semibold sm:text-sm ${
                politica === id
                  ? 'border-acento bg-seleccion text-acento'
                  : 'border-borde bg-fondo text-secundario'
              }`}
            >
              {etiqueta}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2 text-center font-mono text-xs" aria-live="polite">
          <div className="rounded-control border border-borde bg-fondo p-2">
            <div className="font-sans text-[11px] text-secundario">Aciertos</div>
            <div className="text-base font-bold" style={{ color: 'var(--color-exito, #156e3e)' }}>
              {estado.aciertos}
            </div>
          </div>
          <div className="rounded-control border border-borde bg-fondo p-2">
            <div className="font-sans text-[11px] text-secundario">Fallos</div>
            <div className="text-base font-bold" style={{ color: 'var(--color-error, #b91c1c)' }}>
              {estado.fallos}
            </div>
          </div>
          <div className="rounded-control border border-borde bg-fondo p-2">
            <div className="font-sans text-[11px] text-secundario">Tasa</div>
            <div className="text-base font-bold text-texto">{tasa}%</div>
          </div>
        </div>
      </div>

      {/* Controles de acceso */}
      <div className="mb-4 grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-borde bg-fondo p-3">
          <label className="block text-xs font-medium text-secundario">
            Secuencia guiada
            <select
              value={secuenciaId}
              onChange={(e) => {
                setSecuenciaId(e.target.value);
                setIndiceSecuencia(0);
              }}
              className="mt-1 min-h-toque w-full rounded-control border border-borde bg-superficie px-2.5 text-sm text-texto"
            >
              {SECUENCIAS_CACHE.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombre}
                </option>
              ))}
            </select>
          </label>
          <p className="mt-1.5 text-xs text-secundario">{secuenciaActual.descripcion}</p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs text-secundario">
              Siguiente dir.: <strong>{secuenciaActual.direcciones[indiceSecuencia % secuenciaActual.direcciones.length]}</strong>
            </span>
            <button
              type="button"
              onClick={ejecutarSiguienteDeSecuencia}
              className="min-h-toque rounded-control border border-acento bg-seleccion px-3 text-xs font-semibold text-acento"
            >
              Ejecutar acceso
            </button>
          </div>
        </div>

        <form onSubmit={ejecutarDireccionManual} className="rounded-lg border border-borde bg-fondo p-3">
          <label htmlFor="dir-cache-input" className="block text-xs font-medium text-secundario">
            Acceso manual (dirección 0 a 31)
          </label>
          <div className="mt-1 flex gap-2">
            <input
              id="dir-cache-input"
              type="number"
              min={0}
              max={31}
              value={direccionEntrada}
              onChange={(e) => setDireccionEntrada(e.target.value)}
              className="min-h-toque w-full rounded-control border border-borde bg-superficie px-3 font-mono text-sm text-texto"
            />
            <button
              type="submit"
              className="min-h-toque shrink-0 rounded-control border border-borde bg-superficie px-3 text-sm font-medium text-texto hover:bg-seleccion"
            >
              Leer
            </button>
          </div>
          {ultimoEvento && (
            <p data-ultimo-evento aria-live="polite" className="mt-2 text-xs text-texto">
              <strong
                style={{
                  color: ultimoEvento.acierto ? 'var(--color-exito, #156e3e)' : 'var(--color-error, #b91c1c)',
                }}
              >
                {ultimoEvento.acierto ? 'ACIERTO' : 'FALLO'}
              </strong>{' '}
              en dir. <code className="font-mono">{ultimoEvento.direccion}</code> (conjunto {ultimoEvento.conjunto},
              etiqueta {ultimoEvento.etiqueta})
              {ultimoEvento.reemplazoDireccion !== null ? ` · expulsó dir. ${ultimoEvento.reemplazoDireccion}` : ''}.
            </p>
          )}
        </form>
      </div>

      {/* Tabla de conjuntos y líneas de caché */}
      <div className="overflow-x-auto rounded-lg border border-borde">
        <table className="w-full border-collapse text-left font-mono text-xs sm:text-sm">
          <thead className="bg-fondo text-secundario">
            <tr>
              <th className="border-b border-borde px-3 py-2">Conjunto</th>
              <th className="border-b border-borde px-3 py-2">Vía</th>
              <th className="border-b border-borde px-3 py-2">Válida</th>
              <th className="border-b border-borde px-3 py-2">Etiqueta</th>
              <th className="border-b border-borde px-3 py-2">Dirección guardada</th>
            </tr>
          </thead>
          <tbody>
            {estado.conjuntos.map((conjunto, idxC) =>
              conjunto.map((linea, idxV) => {
                const esReciente =
                  ultimoEvento !== null &&
                  ultimoEvento.conjunto === idxC &&
                  ultimoEvento.via === idxV;
                return (
                  <tr
                    key={`${idxC}-${idxV}`}
                    className={esReciente ? 'bg-seleccion font-semibold text-acento' : 'text-texto'}
                  >
                    <td className="border-b border-borde px-3 py-2">{idxC}</td>
                    <td className="border-b border-borde px-3 py-2">{idxV}</td>
                    <td className="border-b border-borde px-3 py-2">{linea.valida ? '1' : '0'}</td>
                    <td className="border-b border-borde px-3 py-2">{linea.etiqueta ?? '—'}</td>
                    <td className="border-b border-borde px-3 py-2">
                      {linea.direccionGuardada !== null ? `RAM[${linea.direccionGuardada}]` : 'Vacía'}
                    </td>
                  </tr>
                );
              }),
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
