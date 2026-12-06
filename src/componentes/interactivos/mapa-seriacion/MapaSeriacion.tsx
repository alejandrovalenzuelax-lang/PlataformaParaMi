import { useMemo, useState } from 'react';
import type { AristaSeriacion, BloqueCarrera, MateriaCarrera } from '../../../lib/carrera';
import { usarReducirMovimiento } from '../usarReducirMovimiento';

interface Props {
  bloques: BloqueCarrera[];
  aristas: AristaSeriacion[];
}

type NodoPosicion = {
  materia: MateriaCarrera;
  x: number;
  y: number;
  ancho: number;
  alto: number;
};

const ANCHO_NODO = 152;
const ALTO_NODO = 44;
const ESPACIO_X = 188;
const ESPACIO_Y = 58;
const MARGEN_X = 20;
const MARGEN_Y = 52;

export function MapaSeriacion({ bloques, aristas }: Props) {
  const reducirMovimiento = usarReducirMovimiento();
  const [seleccionada, setSeleccionada] = useState<string>('FP26');

  const { nodos, porClave, altoSvg, anchoSvg } = useMemo(() => {
    const lista: NodoPosicion[] = [];
    const mapa = new Map<string, NodoPosicion>();
    let maxFilas = 0;

    bloques.forEach((bloque, col) => {
      maxFilas = Math.max(maxFilas, bloque.materias.length);
      bloque.materias.forEach((materia, fila) => {
        const nodo: NodoPosicion = {
          materia,
          x: MARGEN_X + col * ESPACIO_X,
          y: MARGEN_Y + fila * ESPACIO_Y,
          ancho: ANCHO_NODO,
          alto: ALTO_NODO,
        };
        lista.push(nodo);
        mapa.set(materia.clave, nodo);
      });
    });

    return {
      nodos: lista,
      porClave: mapa,
      anchoSvg: MARGEN_X * 2 + Math.max(1, bloques.length - 1) * ESPACIO_X + ANCHO_NODO,
      altoSvg: MARGEN_Y + maxFilas * ESPACIO_Y + 24,
    };
  }, [bloques]);

  const materiaActiva = porClave.get(seleccionada)?.materia ?? nodos[0]?.materia;

  const { previas, siguientes, aristasActivas } = useMemo(() => {
    const prev = new Set<string>();
    const sig = new Set<string>();
    const activas = new Set<string>();
    if (!materiaActiva) return { previas: prev, siguientes: sig, aristasActivas: activas };

    for (const arista of aristas) {
      if (arista.hacia === materiaActiva.clave) {
        prev.add(arista.desde);
        activas.add(`${arista.desde}->${arista.hacia}`);
      }
      if (arista.desde === materiaActiva.clave) {
        sig.add(arista.hacia);
        activas.add(`${arista.desde}->${arista.hacia}`);
      }
    }
    return { previas: prev, siguientes: sig, aristasActivas: activas };
  }, [aristas, materiaActiva]);

  const transicion = reducirMovimiento ? '' : 'transition-opacity duration-150';

  return (
    <div className="grid gap-4">
      <div
        className="overflow-x-auto rounded-control border border-borde bg-superficie p-3"
        tabIndex={0}
        role="region"
        aria-label="Diagrama de seriación de los 5 bloques de la carrera"
      >
        <svg
          viewBox={`0 0 ${anchoSvg} ${altoSvg}`}
          role="group"
          aria-label="Mapa de seriación por bloques: selecciona una materia con clic o teclado para resaltar sus requisitos y las materias que abre"
          className="h-auto min-w-[820px] w-full"
        >
          {/* Encabezados de bloques */}
          {bloques.map((bloque, col) => (
            <text
              key={bloque.id}
              x={MARGEN_X + col * ESPACIO_X + ANCHO_NODO / 2}
              y={26}
              textAnchor="middle"
              className="fill-current text-xs font-semibold"
            >
              {bloque.titulo}
            </text>
          ))}

          {/* Aristas de seriación */}
          {aristas.map((arista) => {
            const origen = porClave.get(arista.desde);
            const destino = porClave.get(arista.hacia);
            if (!origen || !destino) return null;
            const clave = `${arista.desde}->${arista.hacia}`;
            const activa = aristasActivas.has(clave);
            const x1 = origen.x + origen.ancho;
            const y1 = origen.y + origen.alto / 2;
            const x2 = destino.x;
            const y2 = destino.y + destino.alto / 2;
            const cx = (x1 + x2) / 2;
            const d = `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;

            return (
              <path
                key={clave}
                d={d}
                fill="none"
                stroke={activa ? 'var(--color-acento)' : 'var(--color-borde)'}
                strokeWidth={activa ? 2.5 : 1.25}
                strokeDasharray={arista.estricta ? undefined : '5 4'}
                className={transicion}
                opacity={activa ? 1 : 0.45}
              />
            );
          })}

          {/* Nodos de materias */}
          {nodos.map(({ materia, x, y, ancho, alto }) => {
            const esActual = materia.clave === materiaActiva?.clave;
            const esRelacionada = previas.has(materia.clave) || siguientes.has(materia.clave);
            const nombreCorto = materia.nombre.length > 20 ? `${materia.nombre.slice(0, 19)}…` : materia.nombre;

            return (
              <g
                key={materia.clave}
                role="button"
                tabIndex={0}
                aria-pressed={esActual}
                onClick={() => setSeleccionada(materia.clave)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSeleccionada(materia.clave);
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                <rect
                  x={x}
                  y={y}
                  width={ancho}
                  height={alto}
                  rx={8}
                  fill={esActual || esRelacionada ? 'var(--color-seleccion)' : 'var(--color-fondo)'}
                  stroke={esActual ? 'var(--color-acento)' : esRelacionada ? 'var(--color-acento)' : 'var(--color-borde)'}
                  strokeWidth={esActual ? 2.5 : 1.25}
                />
                <text
                  x={x + 10}
                  y={y + 18}
                  fill={esActual ? 'var(--color-acento)' : 'var(--color-texto)'}
                  className="text-xs font-semibold"
                >
                  {materia.clave}
                </text>
                <text
                  x={x + 10}
                  y={y + 34}
                  fill="var(--color-secundario)"
                  className="text-[10px]"
                >
                  {nombreCorto}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <p className="text-xs text-secundario">
        Línea continua = seriación directa (columna «Requiere»). Línea punteada = preparación recomendada desde el bloque actual. Usa clic o Tab + Enter para explorar cada materia.
      </p>

      {materiaActiva && (
        <section
          aria-live="polite"
          className="rounded-control border border-borde bg-superficie p-4"
        >
          <p className="text-xs text-secundario">{materiaActiva.bloque}</p>
          <h3 className="mt-1 text-lg font-semibold">
            {materiaActiva.clave} · {materiaActiva.nombre}
          </h3>
          <div className="mt-2 grid gap-1 text-sm">
            <p>
              <strong>Requiere:</strong>{' '}
              {materiaActiva.requiere.length > 0 ? materiaActiva.requiere.join(', ') : 'Sin seriación previa registrada'}
            </p>
            <p>
              <strong>Abre o prepara para:</strong>{' '}
              {materiaActiva.abreA.length > 0 ? materiaActiva.abreA.join(', ') : 'Materia terminal o sin dependientes registradas'}
            </p>
            {materiaActiva.adelantarRuta && (
              <p>
                <strong>Qué adelantar en la ruta:</strong> {materiaActiva.adelantarRuta}
              </p>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-4 text-sm">
            {materiaActiva.urlMateria && (
              <a href={materiaActiva.urlMateria} className="font-medium text-acento underline underline-offset-4">
                Abrir lecciones de {materiaActiva.clave}
              </a>
            )}
            <a href={`#materia-${materiaActiva.clave.toLowerCase()}`} className="font-medium text-acento underline underline-offset-4">
              Ver temario propuesto de {materiaActiva.clave}
            </a>
          </div>
        </section>
      )}
    </div>
  );
}
