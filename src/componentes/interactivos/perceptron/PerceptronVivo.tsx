import { useEffect, useRef, useState } from 'react';
import {
  calcularExactitudPerceptron,
  calcularRectaFrontera,
  entrenarEpocaPerceptron,
  PUNTOS_INICIALES_PERCEPTRON,
  type PesosPerceptron,
  type PuntoPerceptron,
} from './logica';
import { usarReducirMovimiento } from '../usarReducirMovimiento';

const PESOS_INICIALES: PesosPerceptron = { w1: 0.2, w2: -0.3, sesgo: 0.5 };

export function PerceptronVivo() {
  const [puntos, setPuntos] = useState<PuntoPerceptron[]>(() =>
    PUNTOS_INICIALES_PERCEPTRON.map((p) => ({ ...p })),
  );
  const [pesos, setPesos] = useState<PesosPerceptron>(PESOS_INICIALES);
  const [epoca, setEpoca] = useState(0);
  const [puntoActivo, setPuntoActivo] = useState<number>(1);
  const [arrastrando, setArrastrando] = useState<number | null>(null);
  const [entrenando, setEntrenando] = useState(false);

  const svgRef = useRef<SVGSVGElement>(null);
  const reducirMovimiento = usarReducirMovimiento();

  const exactitud = calcularExactitudPerceptron(pesos, puntos);
  const recta = calcularRectaFrontera(pesos);

  const entrenarPaso = (pasos = 1) => {
    setPesos((actual) => {
      let w = actual;
      for (let i = 0; i < pasos; i++) {
        w = entrenarEpocaPerceptron(w, puntos, 0.05).pesos;
      }
      return w;
    });
    setEpoca((e) => e + pasos);
  };

  useEffect(() => {
    if (!entrenando) return;
    if (reducirMovimiento) {
      setEntrenando(false);
      return;
    }
    const id = window.setInterval(() => {
      entrenarPaso(1);
    }, 350);
    return () => window.clearInterval(id);
  });

  const moverPunto = (id: number, dx: number, dy: number) => {
    setPuntos((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              x: Number(Math.max(0.5, Math.min(9.5, p.x + dx)).toFixed(1)),
              y: Number(Math.max(0.5, Math.min(9.5, p.y + dy)).toFixed(1)),
            }
          : p,
      ),
    );
  };

  const alMoverPuntero = (e: React.PointerEvent<SVGSVGElement>) => {
    if (arrastrando === null || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 10;
    const y = (1 - (e.clientY - rect.top) / rect.height) * 10;
    setPuntos((prev) =>
      prev.map((p) =>
        p.id === arrastrando
          ? {
              ...p,
              x: Number(Math.max(0.5, Math.min(9.5, x)).toFixed(1)),
              y: Number(Math.max(0.5, Math.min(9.5, y)).toFixed(1)),
            }
          : p,
      ),
    );
  };

  const reiniciar = () => {
    setEntrenando(false);
    setPuntos(PUNTOS_INICIALES_PERCEPTRON.map((p) => ({ ...p })));
    setPesos(PESOS_INICIALES);
    setEpoca(0);
  };

  const aSvgX = (x: number) => (x / 10) * 320;
  const aSvgY = (y: number) => (1 - y / 10) * 240;

  return (
    <section
      aria-label="Perceptrón interactivo en vivo"
      className="rounded-xl border border-borde bg-superficie p-4 sm:p-5"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-borde pb-3">
        <div>
          <h3 className="text-lg font-semibold text-texto">Perceptrón en vivo</h3>
          <p className="text-sm text-secundario">
            Arrastra los puntos (o muévelos con teclado) y entrena la frontera lineal paso a paso.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => entrenarPaso(1)}
            className="min-h-toque rounded-control border border-acento bg-seleccion px-3 text-xs font-semibold text-acento sm:text-sm"
          >
            +1 época
          </button>
          <button
            type="button"
            onClick={() => entrenarPaso(10)}
            className="min-h-toque rounded-control border border-borde bg-fondo px-3 text-xs font-medium text-texto sm:text-sm"
          >
            +10 épocas
          </button>
          <button
            type="button"
            aria-pressed={entrenando}
            onClick={() => setEntrenando((v) => !v)}
            className="min-h-toque rounded-control border border-borde bg-fondo px-3 text-xs font-medium text-texto sm:text-sm"
          >
            {entrenando ? 'Pausar' : 'Autoentrenar'}
          </button>
          <button
            type="button"
            onClick={reiniciar}
            className="min-h-toque rounded-control border border-borde bg-fondo px-3 text-xs font-medium text-texto sm:text-sm"
          >
            Reiniciar
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.35fr_1fr] lg:items-start">
        <div className="rounded-lg border border-borde bg-fondo p-2">
          <svg
            ref={svgRef}
            viewBox="0 0 320 240"
            className="h-auto w-full touch-none select-none"
            onPointerMove={alMoverPuntero}
            onPointerUp={() => setArrastrando(null)}
            onPointerLeave={() => setArrastrando(null)}
            role="img"
            aria-label={`Plano de clasificación del perceptrón. Exactitud actual: ${exactitud}%`}
          >
            {/* Cuadrícula sutil */}
            {[2, 4, 6, 8].map((g) => (
              <g key={g}>
                <line x1={aSvgX(g)} y1={0} x2={aSvgX(g)} y2={240} stroke="var(--color-borde)" strokeWidth="0.6" />
                <line x1={0} y1={aSvgY(g)} x2={320} y2={aSvgY(g)} stroke="var(--color-borde)" strokeWidth="0.6" />
              </g>
            ))}

            {/* Recta frontera */}
            {recta && (
              <line
                x1={aSvgX(recta.x1)}
                y1={aSvgY(recta.y1)}
                x2={aSvgX(recta.x2)}
                y2={aSvgY(recta.y2)}
                stroke="var(--color-acento)"
                strokeWidth="2.5"
              />
            )}

            {/* Puntos arrastrables: círculo = clase 1, cuadrado = clase 0 */}
            {puntos.map((p) => {
              const cx = aSvgX(p.x);
              const cy = aSvgY(p.y);
              const seleccionado = p.id === puntoActivo;
              return p.clase === 1 ? (
                <circle
                  key={p.id}
                  cx={cx}
                  cy={cy}
                  r={seleccionado ? 9 : 7}
                  fill="var(--color-acento)"
                  stroke="var(--color-superficie)"
                  strokeWidth="2"
                  className="cursor-grab"
                  onPointerDown={() => {
                    setPuntoActivo(p.id);
                    setArrastrando(p.id);
                  }}
                />
              ) : (
                <rect
                  key={p.id}
                  x={cx - (seleccionado ? 8 : 6.5)}
                  y={cy - (seleccionado ? 8 : 6.5)}
                  width={seleccionado ? 16 : 13}
                  height={seleccionado ? 16 : 13}
                  rx="2"
                  fill="var(--color-texto)"
                  stroke="var(--color-superficie)"
                  strokeWidth="2"
                  className="cursor-grab"
                  onPointerDown={() => {
                    setPuntoActivo(p.id);
                    setArrastrando(p.id);
                  }}
                />
              );
            })}
          </svg>
        </div>

        {/* Estado y control por teclado del punto activo */}
        <div className="space-y-3">
          <div aria-live="polite" className="rounded-lg border border-borde bg-fondo p-3 font-mono text-xs">
            <div className="flex justify-between">
              <span className="font-sans text-secundario">Época:</span>
              <strong className="text-texto">{epoca}</strong>
            </div>
            <div className="mt-1 flex justify-between">
              <span className="font-sans text-secundario">Exactitud:</span>
              <strong className={exactitud === 100 ? 'text-acento' : 'text-texto'}>
                {exactitud}%
              </strong>
            </div>
            <div className="mt-2 border-t border-borde pt-2 text-[11px] text-secundario">
              w1 = {pesos.w1.toFixed(2)} · w2 = {pesos.w2.toFixed(2)} · b = {pesos.sesgo.toFixed(2)}
            </div>
          </div>

          <div className="rounded-lg border border-borde bg-fondo p-3">
            <label className="block text-xs font-medium text-secundario">
              Mover punto con teclado
              <select
                value={puntoActivo}
                onChange={(e) => setPuntoActivo(Number(e.target.value))}
                className="mt-1 min-h-toque w-full rounded-control border border-borde bg-superficie px-2 font-mono text-xs text-texto"
              >
                {puntos.map((p) => (
                  <option key={p.id} value={p.id}>
                    Punto #{p.id} (Clase {p.clase}) · ({p.x}, {p.y})
                  </option>
                ))}
              </select>
            </label>
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              <button type="button" onClick={() => moverPunto(puntoActivo, -0.5, 0)} className="min-h-toque rounded-control border border-borde bg-superficie text-xs font-semibold text-texto" aria-label="Mover a la izquierda">
                ←
              </button>
              <button type="button" onClick={() => moverPunto(puntoActivo, 0, 0.5)} className="min-h-toque rounded-control border border-borde bg-superficie text-xs font-semibold text-texto" aria-label="Mover arriba">
                ↑
              </button>
              <button type="button" onClick={() => moverPunto(puntoActivo, 0, -0.5)} className="min-h-toque rounded-control border border-borde bg-superficie text-xs font-semibold text-texto" aria-label="Mover abajo">
                ↓
              </button>
              <button type="button" onClick={() => moverPunto(puntoActivo, 0.5, 0)} className="min-h-toque rounded-control border border-borde bg-superficie text-xs font-semibold text-texto" aria-label="Mover a la derecha">
                →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
