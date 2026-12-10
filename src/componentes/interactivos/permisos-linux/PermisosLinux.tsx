import { useId, useState } from 'react';
import { aOctal, aSimbolico, avisos, BITS, CLASES, desdeOctal, type Bit, type Clase, type Permisos } from './logica';

const NOMBRE_CLASE: Record<Clase, string> = { usuario: 'Dueño (u)', grupo: 'Grupo (g)', otros: 'Otros (o)' };
const NOMBRE_BIT: Record<Bit, string> = { leer: 'Leer (r = 4)', escribir: 'Escribir (w = 2)', ejecutar: 'Ejecutar (x = 1)' };

export default function PermisosLinux() {
  const id = useId();
  const [permisos, setPermisos] = useState<Permisos>(() => desdeOctal('640')!);
  const [texto, setTexto] = useState('640');
  const octal = aOctal(permisos);
  const lista = avisos(permisos);
  const textoValido = desdeOctal(texto) !== null;

  function cambiar(clase: Clase, bit: Bit, valor: boolean) {
    const siguiente = { ...permisos, [clase]: { ...permisos[clase], [bit]: valor } };
    setPermisos(siguiente);
    setTexto(aOctal(siguiente));
  }

  function escribir(valor: string) {
    setTexto(valor);
    const leidos = desdeOctal(valor);
    if (leidos) setPermisos(leidos);
  }

  return (
    <section aria-label="Calculadora de permisos de Linux" className="my-6 rounded-xl border border-borde bg-superficie p-4 sm:p-5">
      <h3 className="text-lg font-semibold text-texto">Calculadora de permisos</h3>
      <p className="mt-1 text-sm text-secundario">Marca los permisos o escribe el número de tres dígitos. Se piensa en un archivo común, no en una carpeta.</p>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {CLASES.map((clase) => (
          <fieldset key={clase} className="rounded-lg border border-borde bg-fondo p-3">
            <legend className="px-1 text-sm font-semibold text-texto">{NOMBRE_CLASE[clase]}</legend>
            {BITS.map((bit) => (
              <label key={bit} className="flex min-h-toque items-center gap-2 text-sm text-texto">
                <input
                  type="checkbox"
                  checked={permisos[clase][bit]}
                  onChange={(evento) => cambiar(clase, bit, evento.target.checked)}
                />
                {NOMBRE_BIT[bit]}
              </label>
            ))}
          </fieldset>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-4">
        <div>
          <label htmlFor={`${id}-octal`} className="block text-sm font-medium text-texto">Modo en octal</label>
          <input
            id={`${id}-octal`}
            inputMode="numeric"
            maxLength={3}
            value={texto}
            onChange={(evento) => escribir(evento.target.value)}
            aria-invalid={!textoValido}
            aria-describedby={`${id}-ayuda`}
            className="mt-1 min-h-toque w-24 rounded-control border border-borde bg-fondo px-3 font-mono text-texto"
          />
          <p id={`${id}-ayuda`} className="mt-1 text-xs text-secundario">
            {textoValido ? 'Tres dígitos del 0 al 7.' : 'Escribe tres dígitos del 0 al 7.'}
          </p>
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 font-mono text-sm">
          <dt className="text-secundario">ls -l</dt>
          <dd className="text-texto">-{aSimbolico(permisos)}</dd>
          <dt className="text-secundario">comando</dt>
          <dd className="text-texto">chmod {octal} archivo</dd>
        </dl>
      </div>

      <div aria-live="polite" className="mt-4">
        {lista.length === 0 ? (
          <p className="rounded-lg border border-exito bg-exito-suave p-3 text-sm text-exito">Sin señales de riesgo para un archivo privado.</p>
        ) : (
          <ul className="grid gap-2">
            {lista.map(({ id: clave, texto: aviso }) => (
              <li key={clave} className="rounded-lg border border-aviso bg-aviso-suave p-3 text-sm text-aviso">{aviso}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
