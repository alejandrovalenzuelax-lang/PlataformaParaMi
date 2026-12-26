import { useCallback, useEffect, useRef, useState } from 'react';
import {
  armarTarjetasDeFalladas,
  barajarPreguntas,
  calcularResultadosPorUnidad,
  formatearTiempo,
} from '../../../lib/examenes';
import type { PreguntaExamen, ResultadoExamen } from '../../../lib/examenes';
import { guardarResultadoExamen, leerResultadosExamenes } from '../../../lib/examenes-locales';
import { registrarRespuesta, registrarTarjetas } from '../../../lib/progreso';
import { usarReducirMovimiento } from '../usarReducirMovimiento';

interface Props {
  materia: string;
  titulo: string;
  preguntas: PreguntaExamen[];
}

type Fase = 'configurar' | 'activo' | 'resultado';

export function ExamenPractica({ materia, titulo, preguntas }: Props) {
  const reducirMovimiento = usarReducirMovimiento();
  const [fase, setFase] = useState<Fase>('configurar');
  const [cantidad, setCantidad] = useState<number>(() => Math.min(10, preguntas.length));
  const [minutosLimite, setMinutosLimite] = useState<number>(0);

  const [activas, setActivas] = useState<PreguntaExamen[]>([]);
  const [indice, setIndice] = useState(0);
  const [seleccionadas, setSeleccionadas] = useState<Record<string, number>>({});
  const [segundosTranscurridos, setSegundosTranscurridos] = useState(0);
  const [tiempoAgotado, setTiempoAgotado] = useState(false);

  const [ultimoResultado, setUltimoResultado] = useState<ResultadoExamen | null>(null);
  const [falladasResultado, setFalladasResultado] = useState<PreguntaExamen[]>([]);
  const [tarjetasAgregadas, setTarjetasAgregadas] = useState(0);
  const [historial, setHistorial] = useState<ResultadoExamen[]>([]);
  const [aviso, setAviso] = useState('');

  const finalizandoRef = useRef(false);

  const cargarHistorial = useCallback(async () => {
    try {
      const lista = await leerResultadosExamenes(materia);
      setHistorial(lista.slice(0, 8));
    } catch {
      // Sin IndexedDB disponible en entornos restringidos.
    }
  }, [materia]);

  useEffect(() => {
    void cargarHistorial();
  }, [cargarHistorial]);

  const terminarExamen = useCallback(async (
    preguntasActivas: PreguntaExamen[],
    respuestas: Record<string, number>,
    duracion: number,
    conLimite: boolean,
    porTiempo = false,
  ) => {
    if (finalizandoRef.current) return;
    finalizandoRef.current = true;

    const { aciertos, total, porUnidad, falladas } = calcularResultadosPorUnidad(preguntasActivas, respuestas);
    const ahora = new Date();
    const registro: ResultadoExamen = {
      id: `${materia}-${ahora.getTime()}`,
      materia,
      fecha: ahora.toISOString(),
      aciertos,
      total,
      duracionSegundos: duracion,
      conTiempo: conLimite,
      porUnidad,
    };

    setUltimoResultado(registro);
    setFalladasResultado(falladas);
    setTiempoAgotado(porTiempo);
    setFase('resultado');

    // Registrar respuestas en progreso y pasar falladas al repaso espaciado.
    let agregadas = 0;
    try {
      await guardarResultadoExamen(registro);
      for (const pregunta of preguntasActivas) {
        const elegida = respuestas[pregunta.id];
        await registrarRespuesta(pregunta.leccion, pregunta.enunciado, elegida === pregunta.correcta);
      }
      const mapaTarjetas = armarTarjetasDeFalladas(falladas);
      for (const [leccion, tarjetas] of mapaTarjetas.entries()) {
        await registrarTarjetas(leccion, tarjetas);
        agregadas += tarjetas.length;
      }
      setTarjetasAgregadas(agregadas);
      await cargarHistorial();
      setAviso(
        agregadas > 0
          ? `Examen guardado. Se enviaron ${agregadas} pregunta${agregadas === 1 ? '' : 's'} fallada${agregadas === 1 ? '' : 's'} a tu repaso espaciado.`
          : 'Examen guardado. No fallaste ninguna pregunta.',
      );
    } catch {
      setAviso('Examen calificado. No se pudo guardar en este navegador.');
    }
  }, [cargarHistorial, materia]);

  useEffect(() => {
    if (fase !== 'activo') return;
    const limiteSegundos = minutosLimite * 60;
    const intervalo = window.setInterval(() => {
      setSegundosTranscurridos((prev) => {
        const siguiente = prev + 1;
        if (limiteSegundos > 0 && siguiente >= limiteSegundos) {
          window.clearInterval(intervalo);
          void terminarExamen(activas, seleccionadas, siguiente, true, true);
        }
        return siguiente;
      });
    }, 1000);
    return () => window.clearInterval(intervalo);
  }, [fase, minutosLimite, activas, seleccionadas, terminarExamen]);

  const iniciarExamen = () => {
    finalizandoRef.current = false;
    const seleccion = barajarPreguntas(preguntas).slice(0, Math.max(1, Math.min(cantidad, preguntas.length)));
    setActivas(seleccion);
    setIndice(0);
    setSeleccionadas({});
    setSegundosTranscurridos(0);
    setTiempoAgotado(false);
    setTarjetasAgregadas(0);
    setAviso('');
    setFase('activo');
  };

  if (preguntas.length === 0) {
    return (
      <section className="estado-vacio max-w-lectura">
        <h2 className="text-lg font-semibold text-texto">Aún no hay preguntas disponibles</h2>
        <p className="mt-1.5 text-sm text-secundario">
          Esta materia o camino todavía no tiene bloques de práctica publicados.
        </p>
      </section>
    );
  }

  const opcionesCantidad = [...new Set([5, 10, 15, preguntas.length].filter((n) => n <= preguntas.length))];
  const transicion = reducirMovimiento ? '' : 'transition-opacity duration-150';

  if (fase === 'configurar') {
    return (
      <div className={`grid gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-start ${transicion}`}>
        <section className="tarjeta min-w-0" aria-labelledby="config-examen">
          <h2 id="config-examen" className="text-xl font-semibold text-texto">Configura tu examen de {titulo}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-secundario">
            Hay {preguntas.length} preguntas en total, tomadas de las lecciones publicadas. Se mezclarán en orden aleatorio y las que falles pasarán automáticamente a tu repaso espaciado.
          </p>

          <fieldset className="mt-5">
            <legend className="etiqueta-campo">Cantidad de preguntas</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {opcionesCantidad.map((valor) => (
                <button
                  key={valor}
                  type="button"
                  aria-pressed={cantidad === valor}
                  onClick={() => setCantidad(valor)}
                  className="chip"
                >
                  {valor === preguntas.length ? `Todas (${valor})` : `${valor} preguntas`}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-5">
            <legend className="etiqueta-campo">Tiempo límite (opcional)</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {[
                { min: 0, etiqueta: 'Sin límite' },
                { min: 5, etiqueta: '5 minutos' },
                { min: 10, etiqueta: '10 minutos' },
                { min: 20, etiqueta: '20 minutos' },
              ].map(({ min, etiqueta }) => (
                <button
                  key={min}
                  type="button"
                  aria-pressed={minutosLimite === min}
                  onClick={() => setMinutosLimite(min)}
                  className="chip"
                >
                  {etiqueta}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-6">
            <button type="button" onClick={iniciarExamen} className="btn btn-primario">
              Empezar examen
            </button>
          </div>
        </section>

        {historial.length > 0 ? (
          <section className="tarjeta min-w-0" aria-labelledby="historial-examenes">
            <h2 id="historial-examenes" className="text-lg font-semibold text-texto">Intentos anteriores</h2>
            <ul className="mt-3 divide-y divide-borde border-y border-borde tabular-nums">
              {historial.map((item) => {
                const pct = item.total > 0 ? Math.round((item.aciertos / item.total) * 100) : 0;
                return (
                  <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                    <span>{new Date(item.fecha).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                    <span className="font-semibold">{item.aciertos} / {item.total} ({pct} %)</span>
                    <span className="text-secundario">Tiempo: {formatearTiempo(item.duracionSegundos)}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : (
          <aside className="tarjeta min-w-0 text-sm text-secundario">
            <h2 className="text-base font-semibold text-texto">Cómo funciona el examen</h2>
            <ul className="mt-2.5 list-disc space-y-1.5 ps-5 leading-relaxed">
              <li>El banco tiene <strong className="text-texto">{preguntas.length} preguntas</strong> de las lecciones publicadas.</li>
              <li>Puedes moverte entre preguntas antes de calificar.</li>
              <li>Las preguntas que falles se agregan automáticamente a <a href="/repasar/" className="enlace font-medium">Repasar</a>.</li>
            </ul>
          </aside>
        )}
      </div>
    );
  }

  if (fase === 'activo') {
    const actual = activas[indice];
    const respondidas = Object.keys(seleccionadas).length;
    const limiteSegundos = minutosLimite * 60;
    const tiempoMostrar = limiteSegundos > 0
      ? `Restante: ${formatearTiempo(Math.max(0, limiteSegundos - segundosTranscurridos))}`
      : `Tiempo: ${formatearTiempo(segundosTranscurridos)}`;

    return (
      <section className={`grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(17rem,0.75fr)] lg:items-start ${transicion}`} aria-labelledby="pregunta-actual">
        <div className="grid min-w-0 gap-5">
          <article className="tarjeta min-w-0">
            <p className="text-sm font-medium text-secundario">Unidad: {actual.unidad}</p>
            <h2 id="pregunta-actual" className="mt-2 max-w-lectura text-lg font-semibold leading-snug text-texto sm:text-xl">{actual.enunciado}</h2>

            <ul className="mt-4 grid gap-2.5">
              {actual.opciones.map((opcion, idx) => {
                const marcada = seleccionadas[actual.id] === idx;
                return (
                  <li key={idx}>
                    <button
                      type="button"
                      aria-pressed={marcada}
                      onClick={() => setSeleccionadas((prev) => ({ ...prev, [actual.id]: idx }))}
                      className="flex w-full min-h-toque items-center justify-between gap-3 rounded-control border border-borde bg-fondo px-4 py-2.5 text-start text-texto hover:border-borde-fuerte hover:bg-superficie-alt aria-pressed:border-acento aria-pressed:bg-seleccion aria-pressed:font-medium aria-pressed:text-acento"
                    >
                      <span>{opcion}</span>
                      {marcada && (
                        <span className="shrink-0 text-xs font-semibold text-acento" aria-hidden="true">Seleccionada</span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </article>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={indice === 0}
                onClick={() => setIndice((i) => Math.max(0, i - 1))}
                className="btn btn-secundario disabled:opacity-50"
              >
                Anterior
              </button>
              {indice < activas.length - 1 && (
                <button
                  type="button"
                  onClick={() => setIndice((i) => Math.min(activas.length - 1, i + 1))}
                  className="btn btn-secundario"
                >
                  Siguiente
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => void terminarExamen(activas, seleccionadas, segundosTranscurridos, minutosLimite > 0, false)}
              className="btn btn-primario"
            >
              Calificar examen
            </button>
          </div>
        </div>

        <aside className="tarjeta grid gap-3 text-sm tabular-nums lg:sticky lg:top-6">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-texto">Pregunta {indice + 1} de {activas.length}</span>
            <span className="insignia font-mono">{tiempoMostrar}</span>
          </div>
          <p className="text-secundario">Respondidas: {respondidas} / {activas.length}</p>
          <div className="flex flex-wrap gap-1.5 pt-1" role="group" aria-label="Ir a una pregunta">
            {activas.map((p, i) => {
              const contestada = seleccionadas[p.id] !== undefined;
              const esActual = i === indice;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setIndice(i)}
                  aria-current={esActual ? 'step' : undefined}
                  className={[
                    'min-h-toque min-w-[2.75rem] rounded-control border font-mono text-xs font-semibold',
                    esActual
                      ? 'border-acento bg-acento text-sobre-acento'
                      : contestada
                        ? 'border-acento bg-seleccion text-acento'
                        : 'border-borde bg-fondo text-secundario hover:border-borde-fuerte',
                  ].join(' ')}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
        </aside>
      </section>
    );
  }

  const pctTotal = ultimoResultado && ultimoResultado.total > 0
    ? Math.round((ultimoResultado.aciertos / ultimoResultado.total) * 100)
    : 0;

  return (
    <div className={`grid gap-8 ${transicion}`}>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-start">
        <section className="tarjeta min-w-0" aria-labelledby="resumen-examen">
        <h2 id="resumen-examen" className="text-xl font-semibold text-texto">Resultado del examen</h2>
        {tiempoAgotado && (
          <p className="mt-2 font-medium text-error">Se terminó el tiempo límite y el examen se calificó con tus respuestas hasta ese momento.</p>
        )}
        <p className="mt-2 text-2xl font-semibold text-texto tabular-nums">
          {ultimoResultado?.aciertos ?? 0} de {ultimoResultado?.total ?? 0} aciertos ({pctTotal} %)
        </p>
        <p className="mt-1 text-sm text-secundario tabular-nums">
          Duración: {formatearTiempo(ultimoResultado?.duracionSegundos ?? 0)}
        </p>
        <p role="status" className="mt-3 rounded-control bg-seleccion p-3.5 text-sm text-acento">
          {aviso || 'Examen calificado.'}
          {tarjetasAgregadas > 0 && (
            <>
              {' '}
              <a href="/repasar/" className="font-semibold underline underline-offset-4">Ir a repasar tarjetas</a>
            </>
          )}
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={iniciarExamen} className="btn btn-primario">
            Otro examen aleatorio
          </button>
          <button type="button" onClick={() => setFase('configurar')} className="btn btn-secundario">
            Cambiar configuración
          </button>
        </div>
      </section>

      {ultimoResultado && ultimoResultado.porUnidad.length > 0 && (
        <section className="tarjeta min-w-0" aria-labelledby="resultado-por-unidad">
          <h2 id="resultado-por-unidad" className="text-lg font-semibold text-texto">Resultado por unidad</h2>
          <div className="mt-3 max-w-full overflow-x-auto rounded-control border border-borde bg-fondo" tabIndex={0} role="region" aria-label="Tabla de resultados por unidad">
            <table className="w-full border-collapse text-start text-sm">
              <thead>
                <tr className="border-b border-borde bg-superficie-alt text-secundario">
                  <th className="px-3.5 py-2.5 font-semibold">Unidad</th>
                  <th className="px-3.5 py-2.5 font-semibold">Aciertos</th>
                  <th className="px-3.5 py-2.5 font-semibold">Porcentaje</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borde tabular-nums">
                {ultimoResultado.porUnidad.map((u) => (
                  <tr key={u.leccion}>
                    <td className="px-3.5 py-2.5">
                      <a href={`/${u.leccion}/`} className="enlace">{u.unidad}</a>
                    </td>
                    <td className="px-3.5 py-2.5">{u.aciertos} / {u.total}</td>
                    <td className="px-3.5 py-2.5 font-semibold">{u.porcentaje} %</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      </div>

      {falladasResultado.length > 0 && (
        <section className="seccion-abierta min-w-0" aria-labelledby="preguntas-falladas">
          <h2 id="preguntas-falladas" className="text-lg font-semibold text-texto">Preguntas para repasar ({falladasResultado.length})</h2>
          <ul className="mt-4 grid gap-4 xl:grid-cols-2">
            {falladasResultado.map((pregunta) => {
              const elegida = seleccionadas[pregunta.id];
              return (
                <li key={pregunta.id} className="tarjeta min-w-0">
                  <p className="text-xs text-secundario">{pregunta.unidad}</p>
                  <p className="mt-1 font-semibold text-texto">{pregunta.enunciado}</p>

                  <div className="mt-3 grid gap-2 text-sm">
                    <p className="flex items-start gap-2 rounded-control border border-error bg-error-suave px-3 py-2 text-error">
                      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="mt-0.5 h-4 w-4 shrink-0">
                        <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                      </svg>
                      <span>
                        <strong>Tu respuesta (incorrecta):</strong>{' '}
                        {elegida !== undefined ? pregunta.opciones[elegida] : 'Sin responder'}
                      </span>
                    </p>

                    <p className="flex items-start gap-2 rounded-control border border-exito bg-exito-suave px-3 py-2 text-exito">
                      <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="mt-0.5 h-4 w-4 shrink-0">
                        <path d="M4.5 10.5l3.5 3.5 7.5-8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span>
                        <strong>Respuesta correcta:</strong> {pregunta.opciones[pregunta.correcta]}
                      </span>
                    </p>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-texto">{pregunta.explicacion[pregunta.correcta]}</p>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
