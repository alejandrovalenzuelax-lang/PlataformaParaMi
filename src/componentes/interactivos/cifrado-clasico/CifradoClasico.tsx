import { useId, useState } from 'react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import {
  calcularFrecuencias,
  normalizarClaveVigenere,
  transformarTextoClasico,
  type AlgoritmoClasico,
  type ModoCifrado,
} from './logica';

export default function CifradoClasico() {
  const id = useId();
  const reducirMovimiento = usarReducirMovimiento();
  const [algoritmo, setAlgoritmo] = useState<AlgoritmoClasico>('cesar');
  const [modo, setModo] = useState<ModoCifrado>('cifrar');
  const [texto, setTexto] = useState('SEGURIDAD CON CRIPTOGRAFIA');
  const [desplazamiento, setDesplazamiento] = useState(3);
  const [clave, setClave] = useState('LLAVE');

  const { resultado, pasos } = transformarTextoClasico(texto, algoritmo, modo, desplazamiento, clave);
  const frecuencias = calcularFrecuencias(resultado);
  const claseTransicion = reducirMovimiento ? '' : 'transition-colors duration-150';

  return (
    <section
      aria-label="Laboratorio de cifrado clásico César y Vigenère"
      className="my-6 rounded-xl border border-borde bg-superficie p-4 sm:p-5"
    >
      <h3 className="text-lg font-semibold text-texto">Cifrado clásico: César y Vigenère</h3>
      <p className="mt-1 text-sm text-secundario">
        Compara un desplazamiento fijo (César) frente a una clave repetida (Vigenère) y observa cómo cambia la frecuencia de letras. Estos cifrados son solo históricos y educativos.
      </p>

      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Elegir algoritmo">
        {([
          ['cesar', 'César (desplazamiento fijo)'],
          ['vigenere', 'Vigenère (clave polialfabética)'],
        ] as const).map(([valor, etiqueta]) => (
          <button
            key={valor}
            type="button"
            aria-pressed={algoritmo === valor}
            onClick={() => setAlgoritmo(valor)}
            className={`min-h-toque rounded-control border px-3 text-sm font-medium ${claseTransicion} ${
              algoritmo === valor
                ? 'border-acento bg-acento-suave text-acento'
                : 'border-borde bg-fondo text-texto hover:bg-superficie-alt'
            }`}
          >
            {etiqueta}
          </button>
        ))}

        {([
          ['cifrar', 'Cifrar'],
          ['descifrar', 'Descifrar'],
        ] as const).map(([valor, etiqueta]) => (
          <button
            key={valor}
            type="button"
            aria-pressed={modo === valor}
            onClick={() => setModo(valor)}
            className={`min-h-toque rounded-control border px-3 text-sm font-medium ${claseTransicion} ${
              modo === valor
                ? 'border-acento bg-acento-suave text-acento'
                : 'border-borde bg-fondo text-texto hover:bg-superficie-alt'
            }`}
          >
            {etiqueta}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-texto`} className="block text-sm font-medium text-texto">
            Mensaje de entrada (se normaliza a A–Z)
          </label>
          <input
            id={`${id}-texto`}
            type="text"
            value={texto}
            maxLength={120}
            spellCheck={false}
            onChange={(e) => setTexto(e.target.value)}
            className="mt-1 min-h-toque w-full rounded-control border border-borde bg-fondo px-3 font-mono text-sm text-texto"
          />
        </div>

        {algoritmo === 'cesar' ? (
          <div>
            <label htmlFor={`${id}-desp`} className="block text-sm font-medium text-texto">
              Desplazamiento: <span className="font-mono text-acento">{desplazamiento}</span> posiciones
            </label>
            <input
              id={`${id}-desp`}
              type="range"
              min={0}
              max={25}
              value={desplazamiento}
              onChange={(e) => setDesplazamiento(Number(e.target.value))}
              className="mt-2 min-h-toque w-full accent-acento"
            />
          </div>
        ) : (
          <div>
            <label htmlFor={`${id}-clave`} className="block text-sm font-medium text-texto">
              Clave alfabética (activa: <span className="font-mono text-acento">{normalizarClaveVigenere(clave)}</span>)
            </label>
            <input
              id={`${id}-clave`}
              type="text"
              value={clave}
              maxLength={24}
              spellCheck={false}
              onChange={(e) => setClave(e.target.value)}
              className="mt-1 min-h-toque w-full rounded-control border border-borde bg-fondo px-3 font-mono text-sm text-texto"
            />
          </div>
        )}
      </div>

      <div className="mt-4 rounded-control border border-borde bg-superficie-alt p-3">
        <p className="text-xs font-medium uppercase tracking-wide text-secundario">Resultado ({modo})</p>
        <p aria-live="polite" className="mt-1 break-all font-mono text-base font-semibold text-texto">
          {resultado || '(escribe un mensaje)'}
        </p>
      </div>

      {pasos.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <p className="text-xs font-medium text-secundario">Primeras letras transformadas:</p>
          <table className="mt-1 w-full border-collapse font-mono text-xs">
            <thead>
              <tr className="border-b border-borde text-left text-secundario">
                <th className="px-2 py-1">Entrada</th>
                {algoritmo === 'vigenere' && <th className="px-2 py-1">Clave</th>}
                <th className="px-2 py-1">Despl.</th>
                <th className="px-2 py-1">Salida</th>
              </tr>
            </thead>
            <tbody>
              {pasos.slice(0, 8).map((paso, idx) => (
                <tr key={idx} className="border-b border-borde/60">
                  <td className="px-2 py-1 text-texto">{paso.entrada}</td>
                  {algoritmo === 'vigenere' && <td className="px-2 py-1 text-secundario">{paso.claveLetra}</td>}
                  <td className="px-2 py-1 text-secundario">+{paso.desplazamiento}</td>
                  <td className="px-2 py-1 font-semibold text-acento">{paso.salida}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {frecuencias.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-medium text-secundario">Letras más frecuentes en la salida (pista para criptoanálisis):</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {frecuencias.map((item) => (
              <li
                key={item.letra}
                className="rounded-control border border-borde bg-fondo px-2.5 py-1 font-mono text-xs text-texto"
              >
                {item.letra}: {item.conteo} ({item.porcentaje} %)
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
