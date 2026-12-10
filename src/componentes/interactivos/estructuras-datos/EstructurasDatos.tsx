import { useId, useState } from 'react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import {
  apilar,
  buscarEnHash,
  crearTablaHashInicial,
  desapilar,
  desencolar,
  encolar,
  insertarEnHash,
  type EntradaHash,
  type TipoEstructura,
} from './logica';

const PESTANAS: { id: TipoEstructura; nombre: string }[] = [
  { id: 'pila', nombre: 'Pila (LIFO)' },
  { id: 'cola', nombre: 'Cola (FIFO)' },
  { id: 'hash', nombre: 'Tabla hash' },
];

export default function EstructurasDatos() {
  const idTitulo = useId();
  const idValor = useId();
  const idValorHash = useId();
  const reducirMovimiento = usarReducirMovimiento();

  const [activa, setActiva] = useState<TipoEstructura>('pila');
  const [pila, setPila] = useState<string[]>(['main()', 'leerArchivo()', 'parsear()']);
  const [cola, setCola] = useState<string[]>(['Petición #1', 'Petición #2', 'Petición #3']);
  const [tablaHash, setTablaHash] = useState<EntradaHash[][]>(() => crearTablaHashInicial());
  const [entrada, setEntrada] = useState('');
  const [valorHash, setValorHash] = useState('');
  const [mensaje, setMensaje] = useState('Elige una estructura y ejecuta operaciones para ver cada paso.');
  const [cubetaActiva, setCubetaActiva] = useState<number>(-1);

  return (
    <section
      aria-labelledby={idTitulo}
      className="my-6 rounded-lg border border-borde bg-superficie p-5 text-texto"
    >
      <header className="mb-4 border-b border-borde pb-3">
        <p className="text-xs font-medium uppercase tracking-wide text-secundario">
          Visualizador paso a paso
        </p>
        <h3 id={idTitulo} className="mt-1 text-lg font-semibold text-texto">
          Pila, cola y tabla hash
        </h3>
      </header>

      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Tipo de estructura de datos">
        {PESTANAS.map((tab) => {
          const seleccionada = activa === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={seleccionada}
              onClick={() => {
                setActiva(tab.id);
                setCubetaActiva(-1);
                setMensaje(`Viendo ${tab.nombre}.`);
              }}
              className={[
                'min-h-toque rounded-md border px-3 py-1.5 text-sm font-medium',
                reducirMovimiento ? '' : 'transition-colors',
                seleccionada
                  ? 'border-acento bg-acento-suave text-texto'
                  : 'border-borde bg-superficie-alt text-secundario hover:border-borde-fuerte',
              ].join(' ')}
            >
              {tab.nombre}
            </button>
          );
        })}
      </div>

      {activa !== 'hash' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end gap-2">
            <div className="min-w-44 flex-1">
              <label htmlFor={idValor} className="block text-sm font-medium text-texto">
                Nuevo elemento
              </label>
              <input
                id={idValor}
                type="text"
                value={entrada}
                onChange={(e) => setEntrada(e.target.value)}
                placeholder={activa === 'pila' ? 'Ej. calcular()' : 'Ej. Petición #4'}
                className="mt-1 min-h-toque w-full rounded-md border border-borde bg-superficie-alt px-3 py-2 text-sm text-texto"
              />
            </div>
            <button
              type="button"
              onClick={() => {
                if (activa === 'pila') {
                  const res = apilar(pila, entrada);
                  setPila(res.estado);
                  setMensaje(res.mensaje);
                } else {
                  const res = encolar(cola, entrada);
                  setCola(res.estado);
                  setMensaje(res.mensaje);
                }
                setEntrada('');
              }}
              className="min-h-toque rounded-md bg-acento px-4 py-2 text-sm font-medium text-sobre-acento hover:bg-acento-hover"
            >
              {activa === 'pila' ? 'Apilar (push)' : 'Encolar (enqueue)'}
            </button>
            <button
              type="button"
              onClick={() => {
                if (activa === 'pila') {
                  const res = desapilar(pila);
                  setPila(res.estado);
                  setMensaje(res.mensaje);
                } else {
                  const res = desencolar(cola);
                  setCola(res.estado);
                  setMensaje(res.mensaje);
                }
              }}
              className="min-h-toque rounded-md border border-borde bg-superficie-alt px-4 py-2 text-sm font-medium text-texto hover:border-acento"
            >
              {activa === 'pila' ? 'Desapilar (pop)' : 'Desencolar (dequeue)'}
            </button>
          </div>

          {activa === 'pila' ? (
            <div className="rounded-md border border-borde bg-superficie-alt p-4">
              <p className="mb-2 text-xs font-semibold uppercase text-secundario">
                Tope arriba (último en entrar, primero en salir)
              </p>
              {pila.length === 0 ? (
                <p className="text-sm text-secundario">Pila vacía.</p>
              ) : (
                <ul className="flex flex-col-reverse gap-2">
                  {pila.map((item, idx) => (
                    <li
                      key={`${item}-${idx}`}
                      className={[
                        'flex items-center justify-between rounded border px-3 py-2 font-mono text-sm',
                        idx === pila.length - 1
                          ? 'border-acento bg-acento-suave font-semibold text-texto'
                          : 'border-borde bg-superficie text-texto',
                      ].join(' ')}
                    >
                      <span>{item}</span>
                      <span className="text-xs text-secundario">
                        {idx === pila.length - 1 ? 'TOPE' : `#${idx}`}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <div className="rounded-md border border-borde bg-superficie-alt p-4">
              <p className="mb-2 text-xs font-semibold uppercase text-secundario">
                Frente a la izquierda (primero en entrar, primero en salir)
              </p>
              {cola.length === 0 ? (
                <p className="text-sm text-secundario">Cola vacía.</p>
              ) : (
                <ul className="flex flex-wrap gap-2">
                  {cola.map((item, idx) => (
                    <li
                      key={`${item}-${idx}`}
                      className={[
                        'rounded border px-3 py-2 font-mono text-sm',
                        idx === 0
                          ? 'border-acento bg-acento-suave font-semibold text-texto'
                          : 'border-borde bg-superficie text-texto',
                      ].join(' ')}
                    >
                      {item}
                      {idx === 0 ? ' (FRENTE)' : ''}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-2 sm:grid-cols-2">
            <div>
              <label htmlFor={idValor} className="block text-sm font-medium text-texto">
                Clave
              </label>
              <input
                id={idValor}
                type="text"
                value={entrada}
                onChange={(e) => setEntrada(e.target.value)}
                placeholder="Ej. FP26"
                className="mt-1 min-h-toque w-full rounded-md border border-borde bg-superficie-alt px-3 py-2 font-mono text-sm text-texto"
              />
            </div>
            <div>
              <label htmlFor={idValorHash} className="block text-sm font-medium text-texto">
                Valor (al insertar)
              </label>
              <input
                id={idValorHash}
                type="text"
                value={valorHash}
                onChange={(e) => setValorHash(e.target.value)}
                placeholder="Ej. Programación Web"
                className="mt-1 min-h-toque w-full rounded-md border border-borde bg-superficie-alt px-3 py-2 text-sm text-texto"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                const res = insertarEnHash(tablaHash, entrada, valorHash);
                setTablaHash(res.estado);
                setCubetaActiva(res.indiceDestacado ?? -1);
                setMensaje(res.mensaje);
              }}
              className="min-h-toque rounded-md bg-acento px-4 py-2 text-sm font-medium text-sobre-acento hover:bg-acento-hover"
            >
              Insertar clave
            </button>
            <button
              type="button"
              onClick={() => {
                const res = buscarEnHash(tablaHash, entrada);
                setCubetaActiva(res.indice);
                setMensaje(res.mensaje);
              }}
              className="min-h-toque rounded-md border border-borde bg-superficie-alt px-4 py-2 text-sm font-medium text-texto hover:border-acento"
            >
              Buscar clave
            </button>
          </div>

          <ul className="grid gap-2">
            {tablaHash.map((cubeta, idx) => (
              <li
                key={idx}
                className={[
                  'flex flex-wrap items-center gap-2 rounded border p-2.5 text-sm',
                  cubetaActiva === idx
                    ? 'border-acento bg-acento-suave'
                    : 'border-borde bg-superficie-alt',
                ].join(' ')}
              >
                <span className="font-mono text-xs font-semibold text-secundario">
                  Cubeta [{idx}]
                </span>
                {cubeta.length === 0 ? (
                  <span className="text-xs text-secundario">vacía</span>
                ) : (
                  cubeta.map((item) => (
                    <span
                      key={item.clave}
                      className="rounded border border-borde bg-superficie px-2 py-0.5 font-mono text-xs text-texto"
                    >
                      {item.clave} → {item.valor}
                    </span>
                  ))
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <p
        aria-live="polite"
        className="mt-4 rounded-md border border-borde bg-superficie-alt p-3 text-sm text-texto"
      >
        {mensaje}
      </p>
    </section>
  );
}
