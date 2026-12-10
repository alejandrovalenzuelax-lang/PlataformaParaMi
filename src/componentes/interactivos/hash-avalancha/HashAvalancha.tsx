import { useEffect, useId, useState } from 'react';
import { bitsDistintos, posicionesCambiadas, sha256Hex } from './logica';

const ORIGINAL = 'Transferir 100 pesos a Ana';
const CAMBIADO = 'Transferir 900 pesos a Ana';

function Resumen({ hex, cambios }: { hex: string; cambios: boolean[] }) {
  return (
    <p className="mt-1 break-all rounded-control bg-superficie-alt p-2 font-mono text-xs leading-relaxed text-texto sm:text-sm">
      {[...hex].map((caracter, indice) =>
        cambios[indice] ? (
          <mark key={indice} className="rounded-sm bg-aviso-suave text-aviso">{caracter}</mark>
        ) : (
          <span key={indice}>{caracter}</span>
        ),
      )}
    </p>
  );
}

export default function HashAvalancha() {
  const id = useId();
  const [a, setA] = useState(ORIGINAL);
  const [b, setB] = useState(CAMBIADO);
  const [resumenes, setResumenes] = useState<[string, string] | null>(null);

  useEffect(() => {
    let vigente = true;
    Promise.all([sha256Hex(a), sha256Hex(b)])
      .then((par) => { if (vigente) setResumenes(par); })
      .catch(() => { if (vigente) setResumenes(null); });
    return () => { vigente = false; };
  }, [a, b]);

  const cambios = resumenes ? posicionesCambiadas(resumenes[0], resumenes[1]) : [];
  const bits = resumenes ? bitsDistintos(resumenes[0], resumenes[1]) : 0;

  return (
    <section aria-label="Efecto avalancha de SHA-256" className="my-6 rounded-xl border border-borde bg-superficie p-4 sm:p-5">
      <h3 className="text-lg font-semibold text-texto">Una letra, otro resumen</h3>
      <p className="mt-1 text-sm text-secundario">
        Cambia un carácter en uno de los textos. El resumen SHA-256 se calcula en tu navegador; en color, los caracteres que cambiaron.
      </p>

      <div className="mt-4 grid gap-4">
        {([['a', a, setA], ['b', b, setB]] as const).map(([clave, valor, cambiar], indice) => (
          <div key={clave}>
            <label htmlFor={`${id}-${clave}`} className="block text-sm font-medium text-texto">Texto {indice + 1}</label>
            <input
              id={`${id}-${clave}`}
              value={valor}
              maxLength={200}
              spellCheck={false}
              onChange={(evento) => cambiar(evento.target.value)}
              className="mt-1 min-h-toque w-full rounded-control border border-borde bg-fondo px-3 font-mono text-sm text-texto"
            />
            {resumenes && <Resumen hex={resumenes[indice]} cambios={cambios} />}
          </div>
        ))}
      </div>

      <p aria-live="polite" className="mt-4 text-sm text-texto">
        {!resumenes
          ? 'Este navegador no pudo calcular el resumen (la Web Crypto API necesita HTTPS).'
          : bits === 0
            ? 'Los dos resúmenes son idénticos: el texto es el mismo.'
            : `Cambiaron ${bits} de 256 bits (${Math.round((bits / 256) * 100)} %). Un cambio mínimo en la entrada da un resumen que no se parece al anterior.`}
      </p>
    </section>
  );
}
