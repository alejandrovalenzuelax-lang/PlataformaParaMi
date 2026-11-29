import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { usarReducirMovimiento } from '../usarReducirMovimiento';
import {
  CIRCUITOS_PREDEFINIDOS,
  COMPUERTAS,
  evaluarCircuito,
  generarTablaVerdad,
  type Bit,
  type TipoCompuerta,
} from './logica';

gsap.registerPlugin(useGSAP);

const LISTA_COMPUERTAS: TipoCompuerta[] = ['AND', 'OR', 'XOR', 'NAND', 'NOR', 'XNOR', 'NOT'];

export function CompuertasLogicas() {
  const [a, setA] = useState<Bit>(1);
  const [b, setB] = useState<Bit>(0);
  const [c, setC] = useState<Bit>(1);
  const [compuerta1, setCompuerta1] = useState<TipoCompuerta>('AND');
  const [compuerta2, setCompuerta2] = useState<TipoCompuerta>('OR');
  const [compuertaSalida, setCompuertaSalida] = useState<TipoCompuerta>('XOR');
  const [mostrarTabla, setMostrarTabla] = useState(false);

  const reducirMovimiento = usarReducirMovimiento();
  const contenedorRef = useRef<HTMLDivElement>(null);

  const resultado = evaluarCircuito(compuerta1, compuerta2, compuertaSalida, a, b, c);
  const tabla = generarTablaVerdad(compuerta1, compuerta2, compuertaSalida);

  useGSAP(
    () => {
      if (reducirMovimiento) return;
      gsap.fromTo(
        '[data-pulso-salida]',
        { scale: 0.94, opacity: 0.7 },
        { scale: 1, opacity: 1, duration: 0.18, ease: 'power2.out' },
      );
    },
    { scope: contenedorRef, dependencies: [resultado.salida, resultado.intermedia1, resultado.intermedia2, reducirMovimiento] },
  );

  const aplicarPredefinido = (id: string) => {
    const preset = CIRCUITOS_PREDEFINIDOS.find((p) => p.id === id);
    if (!preset) return;
    setCompuerta1(preset.compuerta1);
    setCompuerta2(preset.compuerta2);
    setCompuertaSalida(preset.compuertaSalida);
  };

  const reiniciar = () => {
    setA(0);
    setB(0);
    setC(0);
    setCompuerta1('AND');
    setCompuerta2('OR');
    setCompuertaSalida('XOR');
  };

  const colorCable = (bit: Bit) => (bit === 1 ? 'var(--color-exito, #156e3e)' : 'var(--color-borde, #cbd3df)');

  return (
    <section
      ref={contenedorRef}
      aria-label="Simulador de compuertas lógicas"
      className="rounded-xl border border-borde bg-superficie p-4 sm:p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-borde pb-3">
        <div>
          <h3 className="text-lg font-semibold text-texto">Compuertas lógicas y circuitos</h3>
          <p className="text-sm text-secundario">
            Cambia las entradas o las compuertas para ver cómo se propaga cada bit.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMostrarTabla((v) => !v)}
            aria-expanded={mostrarTabla}
            className="min-h-toque rounded-control border border-borde bg-fondo px-3 text-sm font-medium text-texto hover:bg-seleccion"
          >
            {mostrarTabla ? 'Ocultar tabla' : 'Tabla de verdad'}
          </button>
          <button
            type="button"
            onClick={reiniciar}
            className="min-h-toque rounded-control border border-borde bg-fondo px-3 text-sm font-medium text-texto hover:bg-seleccion"
          >
            Reiniciar
          </button>
        </div>
      </div>

      {/* Circuitos predefinidos */}
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Circuitos de ejemplo">
        {CIRCUITOS_PREDEFINIDOS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            onClick={() => aplicarPredefinido(preset.id)}
            className="min-h-toque rounded-control border border-borde bg-fondo px-3 text-xs font-medium text-secundario hover:bg-seleccion hover:text-acento"
          >
            {preset.nombre}
          </button>
        ))}
      </div>

      {/* Controles de entradas y compuertas */}
      <div className="grid gap-4 md:grid-cols-[auto_1fr_auto] md:items-center">
        {/* Entradas A, B, C */}
        <div className="flex flex-row justify-around gap-2 md:flex-col">
          {(
            [
              ['A', a, setA],
              ['B', b, setB],
              ['C', c, setC],
            ] as const
          ).map(([etiqueta, valor, setter]) => (
            <button
              key={etiqueta}
              type="button"
              aria-pressed={valor === 1}
              onClick={() => setter(valor === 1 ? 0 : 1)}
              className={`flex min-h-toque min-w-[78px] items-center justify-between gap-2 rounded-control border px-3 font-mono text-sm font-semibold ${
                valor === 1
                  ? 'border-acento bg-seleccion text-acento'
                  : 'border-borde bg-fondo text-secundario'
              }`}
            >
              <span>{etiqueta}</span>
              <span>{valor}</span>
            </button>
          ))}
        </div>

        {/* Diagrama SVG del circuito */}
        <div className="overflow-x-auto rounded-lg border border-borde bg-fondo p-3">
          <svg
            viewBox="0 0 420 190"
            className="mx-auto h-auto w-full max-w-[420px]"
            role="img"
            aria-label={`Circuito ${compuerta1} y ${compuerta2} hacia ${compuertaSalida}. Salida actual: ${resultado.salida}`}
          >
            {/* Cables entrada -> Etapa 1 */}
            <path d="M 20 35 H 95" stroke={colorCable(a)} strokeWidth={a ? 3 : 2} strokeDasharray={a ? undefined : '5 4'} fill="none" />
            <path d="M 20 95 H 60 V 60 H 95" stroke={colorCable(b)} strokeWidth={b ? 3 : 2} strokeDasharray={b ? undefined : '5 4'} fill="none" />
            <path d="M 60 95 V 125 H 95" stroke={colorCable(b)} strokeWidth={b ? 3 : 2} strokeDasharray={b ? undefined : '5 4'} fill="none" />
            <path d="M 20 155 H 95" stroke={colorCable(c)} strokeWidth={c ? 3 : 2} strokeDasharray={c ? undefined : '5 4'} fill="none" />

            {/* Cables Etapa 1 -> Etapa 2 */}
            <path
              d="M 185 48 H 225 V 82 H 255"
              stroke={colorCable(resultado.intermedia1)}
              strokeWidth={resultado.intermedia1 ? 3 : 2}
              strokeDasharray={resultado.intermedia1 ? undefined : '5 4'}
              fill="none"
            />
            <path
              d="M 185 140 H 225 V 108 H 255"
              stroke={colorCable(resultado.intermedia2)}
              strokeWidth={resultado.intermedia2 ? 3 : 2}
              strokeDasharray={resultado.intermedia2 ? undefined : '5 4'}
              fill="none"
            />

            {/* Cable salida */}
            <path
              d="M 345 95 H 395"
              stroke={colorCable(resultado.salida)}
              strokeWidth={resultado.salida ? 3.5 : 2}
              strokeDasharray={resultado.salida ? undefined : '5 4'}
              fill="none"
            />

            {/* Etiquetas de bits en entradas */}
            <text x="8" y="39" className="fill-current font-mono text-xs text-texto">A={a}</text>
            <text x="8" y="99" className="fill-current font-mono text-xs text-texto">B={b}</text>
            <text x="8" y="159" className="fill-current font-mono text-xs text-texto">C={c}</text>

            {/* Bloques de compuertas */}
            <g transform="translate(95, 23)">
              <rect width="90" height="50" rx="8" fill="var(--color-superficie)" stroke="var(--color-borde)" strokeWidth="1.5" />
              <text x="45" y="24" textAnchor="middle" className="fill-current font-mono text-xs font-semibold text-texto">
                {compuerta1}
              </text>
              <text x="45" y="40" textAnchor="middle" className="fill-current font-mono text-[11px] text-secundario">
                out: {resultado.intermedia1}
              </text>
            </g>

            <g transform="translate(95, 115)">
              <rect width="90" height="50" rx="8" fill="var(--color-superficie)" stroke="var(--color-borde)" strokeWidth="1.5" />
              <text x="45" y="24" textAnchor="middle" className="fill-current font-mono text-xs font-semibold text-texto">
                {compuerta2}
              </text>
              <text x="45" y="40" textAnchor="middle" className="fill-current font-mono text-[11px] text-secundario">
                out: {resultado.intermedia2}
              </text>
            </g>

            <g transform="translate(255, 70)">
              <rect width="90" height="50" rx="8" fill="var(--color-superficie)" stroke="var(--color-acento)" strokeWidth="2" />
              <text x="45" y="24" textAnchor="middle" className="fill-current font-mono text-xs font-semibold text-acento">
                {compuertaSalida}
              </text>
              <text x="45" y="40" textAnchor="middle" className="fill-current font-mono text-[11px] text-texto">
                Q: {resultado.salida}
              </text>
            </g>
          </svg>
        </div>

        {/* Indicador de salida Q */}
        <div
          data-pulso-salida
          aria-live="polite"
          className="flex flex-col items-center justify-center rounded-lg border border-borde bg-fondo px-5 py-4 text-center"
        >
          <span className="text-xs font-medium text-secundario">Salida Q</span>
          <span
            className="mt-1 font-mono text-3xl font-bold"
            style={{ color: resultado.salida === 1 ? 'var(--color-exito, #156e3e)' : 'var(--color-secundario)' }}
          >
            {resultado.salida}
          </span>
          <span className="mt-1 text-xs text-secundario">{resultado.salida === 1 ? 'Alto (1)' : 'Bajo (0)'}</span>
        </div>
      </div>

      {/* Selectores de compuertas */}
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {(
          [
            ['Compuerta 1 (A, B)', compuerta1, setCompuerta1],
            ['Compuerta 2 (B, C)', compuerta2, setCompuerta2],
            ['Compuerta final', compuertaSalida, setCompuertaSalida],
          ] as const
        ).map(([label, valor, setter]) => (
          <label key={label} className="flex flex-col gap-1 text-xs font-medium text-secundario">
            <span>{label}</span>
            <select
              value={valor}
              onChange={(e) => setter(e.target.value as TipoCompuerta)}
              className="min-h-toque rounded-control border border-borde bg-fondo px-3 font-mono text-sm text-texto"
            >
              {LISTA_COMPUERTAS.map((tipo) => (
                <option key={tipo} value={tipo}>
                  {tipo} ({COMPUERTAS[tipo].simbolo})
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>

      {/* Tabla de verdad */}
      {mostrarTabla && (
        <div className="mt-4 overflow-x-auto rounded-lg border border-borde">
          <table className="w-full border-collapse text-left font-mono text-xs sm:text-sm">
            <thead className="bg-fondo text-secundario">
              <tr>
                <th className="border-b border-borde px-3 py-2">A</th>
                <th className="border-b border-borde px-3 py-2">B</th>
                <th className="border-b border-borde px-3 py-2">C</th>
                <th className="border-b border-borde px-3 py-2">{compuerta1}</th>
                <th className="border-b border-borde px-3 py-2">{compuerta2}</th>
                <th className="border-b border-borde px-3 py-2">Salida Q</th>
              </tr>
            </thead>
            <tbody>
              {tabla.map((fila) => {
                const activa = fila.a === a && fila.b === b && fila.c === c;
                return (
                  <tr
                    key={`${fila.a}${fila.b}${fila.c}`}
                    className={activa ? 'bg-seleccion font-semibold text-acento' : 'text-texto'}
                  >
                    <td className="border-b border-borde px-3 py-1.5">{fila.a}</td>
                    <td className="border-b border-borde px-3 py-1.5">{fila.b}</td>
                    <td className="border-b border-borde px-3 py-1.5">{fila.c}</td>
                    <td className="border-b border-borde px-3 py-1.5">{fila.intermedia1}</td>
                    <td className="border-b border-borde px-3 py-1.5">{fila.intermedia2}</td>
                    <td className="border-b border-borde px-3 py-1.5">{fila.salida}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
