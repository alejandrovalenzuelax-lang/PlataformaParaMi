import { useId, useState } from 'react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import { calcularIntercambioDh, GRUPOS_DH } from './logica';

export default function DiffieHellman() {
  const id = useId();
  const reducirMovimiento = usarReducirMovimiento();
  const [grupoId, setGrupoId] = useState(GRUPOS_DH[0].id);
  const [secretoAna, setSecretoAna] = useState(6);
  const [secretoBeto, setSecretoBeto] = useState(15);

  const grupo = GRUPOS_DH.find((item) => item.id === grupoId) ?? GRUPOS_DH[0];
  const res = calcularIntercambioDh(grupo.p, grupo.g, secretoAna, secretoBeto);
  const claseTransicion = reducirMovimiento ? '' : 'transition-colors duration-150';

  return (
    <section
      aria-label="Simulador de intercambio de llaves Diffie-Hellman"
      className="my-6 rounded-xl border border-borde bg-superficie p-4 sm:p-5"
    >
      <h3 className="text-lg font-semibold text-texto">Intercambio de llaves Diffie-Hellman (números chicos)</h3>
      <p className="mt-1 text-sm text-secundario">
        Ana y Beto acuerdan una llave secreta idéntica hablando por un canal público, sin enviarse jamás sus secretos privados. En producción se usan primos de ≥ 2048 bits o curvas elípticas (X25519), nunca números chicos.
      </p>

      <div className="mt-4">
        <label htmlFor={`${id}-grupo`} className="block text-sm font-medium text-texto">
          1. Parámetros públicos acordados (públicos para todos)
        </label>
        <select
          id={`${id}-grupo`}
          value={grupo.id}
          onChange={(e) => setGrupoId(e.target.value)}
          className={`mt-1 min-h-toque w-full rounded-control border border-borde bg-fondo px-3 text-sm text-texto ${claseTransicion}`}
        >
          {GRUPOS_DH.map((item) => (
            <option key={item.id} value={item.id}>
              {item.etiqueta}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-control border border-borde bg-fondo p-3">
          <label htmlFor={`${id}-ana`} className="block text-sm font-medium text-texto">
            2. Secreto privado de Ana (<span className="font-mono text-acento">a = {res.secretoAna}</span>)
          </label>
          <input
            id={`${id}-ana`}
            type="range"
            min={1}
            max={grupo.p - 2}
            value={res.secretoAna}
            onChange={(e) => setSecretoAna(Number(e.target.value))}
            className="mt-2 min-h-toque w-full accent-acento"
          />
          <p className="mt-1 font-mono text-xs text-secundario">
            Envía A = {grupo.g}^{res.secretoAna} mod {grupo.p} ={' '}
            <strong className="text-texto">{res.publicaAna}</strong>
          </p>
        </div>

        <div className="rounded-control border border-borde bg-fondo p-3">
          <label htmlFor={`${id}-beto`} className="block text-sm font-medium text-texto">
            2. Secreto privado de Beto (<span className="font-mono text-acento">b = {res.secretoBeto}</span>)
          </label>
          <input
            id={`${id}-beto`}
            type="range"
            min={1}
            max={grupo.p - 2}
            value={res.secretoBeto}
            onChange={(e) => setSecretoBeto(Number(e.target.value))}
            className="mt-2 min-h-toque w-full accent-acento"
          />
          <p className="mt-1 font-mono text-xs text-secundario">
            Envía B = {grupo.g}^{res.secretoBeto} mod {grupo.p} ={' '}
            <strong className="text-texto">{res.publicaBeto}</strong>
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-control border border-borde bg-superficie-alt p-3">
        <p className="text-xs font-medium uppercase tracking-wide text-secundario">
          3. Lo que captura un observador en la red
        </p>
        <p className="mt-1 font-mono text-xs text-texto sm:text-sm">
          p = {res.p}, g = {res.g}, A = {res.publicaAna}, B = {res.publicaBeto} (nunca viajan a ni b)
        </p>
      </div>

      <div aria-live="polite" className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-control border border-acento bg-acento-suave p-3">
          <p className="text-xs font-medium text-acento">4. Llave calculada por Ana</p>
          <p className="mt-1 font-mono text-sm font-semibold text-texto">
            s = B^a mod p = {res.publicaBeto}^{res.secretoAna} mod {res.p} = {res.compartidaAna}
          </p>
        </div>
        <div className="rounded-control border border-acento bg-acento-suave p-3">
          <p className="text-xs font-medium text-acento">4. Llave calculada por Beto</p>
          <p className="mt-1 font-mono text-sm font-semibold text-texto">
            s = A^b mod p = {res.publicaAna}^{res.secretoBeto} mod {res.p} = {res.compartidaBeto}
          </p>
        </div>
      </div>
    </section>
  );
}
