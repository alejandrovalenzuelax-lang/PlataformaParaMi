import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import type { Bit } from '../compuertas-logicas/logica';
import {
  bitsAConSigno,
  bitsANumero,
  ejecutarAlu,
  type Bits4,
  type OperacionAlu,
} from './logica';

gsap.registerPlugin(useGSAP);

const OPERACIONES: { id: OperacionAlu; etiqueta: string }[] = [
  { id: 'SUMAR', etiqueta: 'A + B' },
  { id: 'RESTAR', etiqueta: 'A − B' },
  { id: 'AND', etiqueta: 'A AND B' },
  { id: 'OR', etiqueta: 'A OR B' },
  { id: 'XOR', etiqueta: 'A XOR B' },
  { id: 'NOT_A', etiqueta: 'NOT A' },
];

const PESOS = [8, 4, 2, 1];

export function SumadorAlu() {
  const [a, setA] = useState<Bits4>([0, 1, 0, 1]); // 5
  const [b, setB] = useState<Bits4>([0, 0, 1, 1]); // 3
  const [operacion, setOperacion] = useState<OperacionAlu>('SUMAR');

  const reducirMovimiento = usarReducirMovimiento();
  const contenedorRef = useRef<HTMLDivElement>(null);

  const res = ejecutarAlu(a, b, operacion);

  useGSAP(
    () => {
      if (reducirMovimiento) return;
      gsap.fromTo(
        '[data-bit-resultado]',
        { y: -4, opacity: 0.65 },
        { y: 0, opacity: 1, duration: 0.2, stagger: 0.04, ease: 'power2.out' },
      );
    },
    { scope: contenedorRef, dependencies: [a, b, operacion, reducirMovimiento] },
  );

  const alternarBit = (actual: Bits4, indice: number, setter: (nuevo: Bits4) => void) => {
    const copia: Bits4 = [...actual];
    copia[indice] = (copia[indice] === 1 ? 0 : 1) as Bit;
    setter(copia);
  };

  const reiniciar = () => {
    setA([0, 1, 0, 1]);
    setB([0, 0, 1, 1]);
    setOperacion('SUMAR');
  };

  return (
    <section
      ref={contenedorRef}
      aria-label="Sumador y ALU de 4 bits"
      className="rounded-xl border border-borde bg-superficie p-4 sm:p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-borde pb-3">
        <div>
          <h3 className="text-lg font-semibold text-texto">Sumador y ALU de 4 bits</h3>
          <p className="text-sm text-secundario">
            Enciende o apaga bits de A y B y observa el acarreo y las banderas del procesador.
          </p>
        </div>
        <button
          type="button"
          onClick={reiniciar}
          className="min-h-toque rounded-control border border-borde bg-fondo px-3 text-sm font-medium text-texto hover:bg-seleccion"
        >
          Reiniciar
        </button>
      </div>

      {/* Selector de operación */}
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Operación de la ALU">
        {OPERACIONES.map((op) => {
          const activa = operacion === op.id;
          return (
            <button
              key={op.id}
              type="button"
              aria-pressed={activa}
              onClick={() => setOperacion(op.id)}
              className={`min-h-toque rounded-control border px-3 font-mono text-sm font-semibold ${
                activa
                  ? 'border-acento bg-seleccion text-acento'
                  : 'border-borde bg-fondo text-secundario hover:bg-seleccion'
              }`}
            >
              {op.etiqueta}
            </button>
          );
        })}
      </div>

      {/* Registros A y B */}
      <div className="grid gap-4 sm:grid-cols-2">
        {(
          [
            ['Registro A', a, setA, false],
            ['Registro B', b, setB, operacion === 'NOT_A'],
          ] as const
        ).map(([nombre, bits, setter, deshabilitado]) => (
          <div key={nombre} className="rounded-lg border border-borde bg-fondo p-3">
            <div className="mb-2 flex items-center justify-between text-xs text-secundario">
              <span className="font-semibold text-texto">{nombre}</span>
              <span className="font-mono">
                {bitsANumero(bits)} (c/signo: {bitsAConSigno(bits)})
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {bits.map((bit, idx) => (
                <button
                  key={`${nombre}-${PESOS[idx]}`}
                  type="button"
                  disabled={deshabilitado}
                  aria-pressed={bit === 1}
                  aria-label={`${nombre}, bit de peso ${PESOS[idx]}, valor ${bit}`}
                  onClick={() => alternarBit(bits, idx, setter)}
                  className={`flex min-h-toque flex-col items-center justify-center rounded-control border font-mono ${
                    deshabilitado
                      ? 'cursor-not-allowed border-borde bg-superficie opacity-50'
                      : bit === 1
                        ? 'border-acento bg-seleccion text-acento font-bold'
                        : 'border-borde bg-superficie text-secundario'
                  }`}
                >
                  <span className="text-base leading-none">{bit}</span>
                  <span className="mt-1 text-[10px] opacity-80">{PESOS[idx]}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Cadena de acarreo (solo en suma/resta) */}
      {res.pasosSumador.length > 0 && (
        <div className="mt-4 rounded-lg border border-borde bg-fondo p-3">
          <p className="mb-2 text-xs font-medium text-secundario">
            Propagación de acarreo (de bit menos significativo a más significativo):
          </p>
          <div className="grid grid-cols-4 gap-2 text-center font-mono text-xs">
            {[...res.pasosSumador].reverse().map((paso) => (
              <div key={paso.indiceBit} className="rounded-control border border-borde bg-superficie p-2">
                <div className="text-[10px] text-secundario">Bit {paso.indiceBit}</div>
                <div className="mt-0.5 text-texto">
                  {paso.a}+{paso.b}+{paso.acarreoEntrada}
                </div>
                <div
                  className="mt-0.5 font-semibold"
                  style={{ color: paso.acarreoSalida ? 'var(--color-aviso, #9a4a06)' : 'var(--color-secundario)' }}
                >
                  C={paso.acarreoSalida}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Resultado y banderas */}
      <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center" aria-live="polite">
        <div className="rounded-lg border border-acento bg-fondo p-3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-acento">Resultado ({operacion})</span>
            <span className="font-mono text-texto">
              Sin signo: <strong>{res.valorSinSigno}</strong> · Con signo: <strong>{res.valorConSigno}</strong> · Hex:{' '}
              <strong>0x{res.valorSinSigno.toString(16).toUpperCase()}</strong>
            </span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {res.resultado.map((bit, idx) => (
              <div
                key={`res-${PESOS[idx]}`}
                data-bit-resultado
                className="flex min-h-toque flex-col items-center justify-center rounded-control border font-mono"
                style={{
                  borderColor: bit === 1 ? 'var(--color-exito, #156e3e)' : 'var(--color-borde)',
                  color: bit === 1 ? 'var(--color-exito, #156e3e)' : 'var(--color-secundario)',
                  backgroundColor: 'var(--color-superficie)',
                }}
              >
                <span className="text-lg font-bold leading-none">{bit}</span>
                <span className="mt-1 text-[10px]">{PESOS[idx]}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Banderas Z C N V */}
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-2" aria-label="Banderas de estado">
          {(
            [
              ['Z', 'Cero', res.banderas.cero],
              ['C', 'Acarreo', res.banderas.acarreo],
              ['N', 'Negativo', res.banderas.negativo],
              ['V', 'Desborde', res.banderas.desbordamiento],
            ] as const
          ).map(([sigla, nombre, activa]) => (
            <div
              key={sigla}
              className={`rounded-control border px-3 py-2 text-center font-mono text-xs ${
                activa ? 'border-acento bg-seleccion text-acento font-semibold' : 'border-borde bg-fondo text-secundario'
              }`}
            >
              <div>{sigla}: {activa ? '1' : '0'}</div>
              <div className="text-[10px] font-sans font-normal">{nombre}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
