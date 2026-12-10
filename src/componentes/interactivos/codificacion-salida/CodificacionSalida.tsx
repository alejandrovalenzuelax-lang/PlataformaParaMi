import { useId, useState } from 'react';
import { codificar, CONTEXTOS } from './logica';

const EJEMPLO = 'Café <b>"Ana"</b> & Luis';

export default function CodificacionSalida() {
  const id = useId();
  const [texto, setTexto] = useState(EJEMPLO);

  return (
    <section aria-label="Codificación de salida por contexto" className="my-6 rounded-xl border border-borde bg-superficie p-4 sm:p-5">
      <h3 className="text-lg font-semibold text-texto">El mismo dato, cuatro contextos</h3>
      <p className="mt-1 text-sm text-secundario">
        Escribe cualquier texto. Abajo ves cómo debe codificarse según el lugar donde se va a insertar. Nada de esto se ejecuta: todo se muestra como texto.
      </p>

      <label htmlFor={`${id}-dato`} className="mt-4 block text-sm font-medium text-texto">Dato que escribió un usuario</label>
      <input
        id={`${id}-dato`}
        value={texto}
        maxLength={200}
        spellCheck={false}
        onChange={(evento) => setTexto(evento.target.value)}
        className="mt-1 min-h-toque w-full rounded-control border border-borde bg-fondo px-3 font-mono text-sm text-texto"
      />
      <button
        type="button"
        onClick={() => setTexto(EJEMPLO)}
        className="mt-2 min-h-toque rounded-control border border-borde bg-fondo px-3 text-xs font-medium text-texto sm:text-sm"
      >
        Volver al ejemplo
      </button>

      <ul className="mt-4 grid gap-3 sm:grid-cols-2" aria-live="polite">
        {CONTEXTOS.map((contexto) => (
          <li key={contexto.id} className="rounded-lg border border-borde bg-fondo p-3">
            <p className="text-sm font-semibold text-texto">{contexto.nombre}</p>
            <p className="mt-1 font-mono text-xs text-secundario">{contexto.ejemplo}</p>
            <p className="mt-2 break-all rounded-control bg-superficie-alt p-2 font-mono text-sm text-texto">{codificar(texto, contexto.id)}</p>
            <p className="mt-2 text-xs text-secundario">{contexto.explicacion}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
