import { useId, useState } from 'react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import {
  crearCadenaInicial,
  minarBloque,
  validarCadena,
  type Bloque,
} from './logica';

const DIFICULTAD = 2;

export default function CadenaBloques() {
  const id = useId();
  const reducirMovimiento = usarReducirMovimiento();
  const [bloques, setBloques] = useState<Bloque[]>(() => crearCadenaInicial(DIFICULTAD));

  const estados = validarCadena(bloques, DIFICULTAD);
  const todaValida = estados.every((e) => e.valido);
  const claseTransicion = reducirMovimiento ? '' : 'transition-colors duration-150';

  function actualizarDatos(indice: number, nuevosDatos: string) {
    setBloques((actuales) =>
      actuales.map((b, i) => (i === indice ? { ...b, datos: nuevosDatos } : b)),
    );
  }

  function reminarBloque(indice: number) {
    setBloques((actuales) => {
      const copia = [...actuales];
      const hashAnterior = indice === 0 ? '0'.repeat(64) : copia[indice - 1].hash;
      copia[indice] = minarBloque(indice, copia[indice].datos, hashAnterior, DIFICULTAD);
      return copia;
    });
  }

  return (
    <section
      aria-label="Simulador de cadena de bloques mínima con prueba de trabajo"
      className="my-6 rounded-xl border border-borde bg-superficie p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-lg font-semibold text-texto">Cadena de bloques mínima (SHA-256 + prueba de trabajo)</h3>
          <p className="mt-1 text-sm text-secundario">
            Edita el texto de cualquier bloque y observa cómo se invalida su hash y rompe el enlace de todos los bloques posteriores. Ejemplo estrictamente educativo (sin criptomonedas reales).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setBloques(crearCadenaInicial(DIFICULTAD))}
          className={`min-h-toque rounded-control border border-borde bg-fondo px-3 text-xs font-medium text-texto hover:bg-superficie-alt ${claseTransicion}`}
        >
          Restaurar cadena
        </button>
      </div>

      <p
        aria-live="polite"
        className={`mt-4 rounded-control border px-3 py-2 text-sm font-medium ${
          todaValida
            ? 'border-acento bg-acento-suave text-texto'
            : 'border-aviso bg-aviso-suave text-texto'
        }`}
      >
        {todaValida
          ? 'Cadena íntegra: todos los bloques cumplen la dificultad (prefijo "00") y enlazan con el hash anterior.'
          : 'Cadena rota: al alterar un dato cambió el hash real y se rompió la cadena desde ese bloque en adelante.'}
      </p>

      <div className="mt-4 grid gap-4">
        {estados.map((estado, idx) => (
          <article
            key={estado.bloque.indice}
            className={`rounded-control border p-4 ${
              estado.valido ? 'border-borde bg-fondo' : 'border-aviso bg-aviso-suave/40'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-texto">
                Bloque #{estado.bloque.indice}{' '}
                <span className="font-mono text-xs text-secundario">(nonce: {estado.bloque.nonce})</span>
              </p>
              <span className="text-xs font-medium text-texto">
                {estado.valido ? 'Válido' : 'Inválido'}
              </span>
            </div>

            <label htmlFor={`${id}-b-${idx}`} className="mt-3 block text-xs font-medium text-secundario">
              Datos del bloque
            </label>
            <input
              id={`${id}-b-${idx}`}
              type="text"
              value={estado.bloque.datos}
              maxLength={100}
              onChange={(e) => actualizarDatos(idx, e.target.value)}
              className="mt-1 min-h-toque w-full rounded-control border border-borde bg-superficie px-3 text-sm text-texto"
            />

            <dl className="mt-3 grid gap-1 font-mono text-xs">
              <div>
                <dt className="inline text-secundario">Hash anterior: </dt>
                <dd className="inline break-all text-texto">{estado.bloque.hashAnterior.slice(0, 24)}…</dd>
              </div>
              <div>
                <dt className="inline text-secundario">Hash calculado: </dt>
                <dd className="inline break-all font-semibold text-acento">{estado.hashEsperado.slice(0, 24)}…</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={() => reminarBloque(idx)}
              className={`mt-3 min-h-toque rounded-control border border-acento bg-acento-suave px-3 text-xs font-medium text-acento hover:opacity-90 ${claseTransicion}`}
            >
              Minar bloque #{estado.bloque.indice} (buscar prefijo &quot;00&quot;)
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
