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
      <section className="max-w-lectura rounded-control border border-borde bg-superficie p-5">
        <h2 className="text-xl font-semibold">Aún no hay preguntas disponibles</h2>
        <p className="mt-2 text-secundario">
          Esta materia o camino todavía no tiene bloques de práctica publicados.
        </p>
      </section>
    );
  }

  const opcionesCantidad = [...new Set([5, 10, 15, preguntas.length].filter((n) => n <= preguntas.length))];
  const transicion = reducirMovimiento ? '' : 'transition-opacity duration-150';

  if (fase === 'configurar') {
    return (
      <div className={`grid max-w-lectura gap-6 ${transicion}`}>
        <section className="rounded-control border border-borde bg-superficie p-5" aria-labelledby="config-examen">
          <h2 id="config-examen" className="text-xl font-semibold">Configura tu examen de {titulo}</h2>
          <p className="mt-1 text-sm text-secundario">
            Hay {preguntas.length} preguntas en total, tomadas de las lecciones publicadas. Se mezclarán en orden aleatorio y las que falles pasarán automáticamente a tu repaso espaciado.
          </p>

          <fieldset className="mt-4">
            <legend className="font-semibold">Cantidad de preguntas</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {opcionesCantidad.map((valor) => (
                <button
                  key={valor}
                  type="button"
                  aria-pressed={cantidad === valor}
                  onClick={() => setCantidad(valor)}
                  className="min-h-toque rounded-control border border-borde px-4 py-2 font-medium aria-pressed:border-acento aria-pressed:bg-seleccion aria-pressed:text-acento"
                >
                  {valor === preguntas.length ? `Todas (${valor})` : `${valor} preguntas`}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-4">
            <legend className="font-semibold">Tiempo límite (opcional)</legend>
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
                  className="min-h-toque rounded-control border border-borde px-4 py-2 font-medium aria-pressed:border-acento aria-pressed:bg-seleccion aria-pressed:text-acento"
                >
                  {etiqueta}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-6">
            <button
              type="button"
              onClick={iniciarExamen}
              className="min-h-toque rounded-control border border-acento bg-seleccion px-5 py-2 font-semibold text-acento hover:underline"
            >
              Empezar examen
            </button>
          </div>
        </section>

        {historial.length > 0 && (
          <section className="rounded-control border border-borde bg-superficie p-5" aria-labelledby="historial-examenes">
            <h2 id="historial-examenes" className="text-xl font-semibold">Intentos anteriores</h2>
            <ul className="mt-3 divide-y divide-borde border-y border-borde">
              {historial.map((item) => {
                const pct = item.total > 0 ? Math.round((item.aciertos / item.total) * 100) : 0;
                return (
                  <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                    <span>{new Date(item.fecha).toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                    <span className="font-semibold">{item.aciertos} / {item.total} ({pct} %)</span>
                    <span className="text-secundario">Tiempo: {formatearTiempo(item.duracionSegundos)}</span>
                  </li>
                );
              })}
            </ul>
          </section>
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
      <section className={`grid max-w-lectura gap-5 ${transicion}`} aria-labelledby="pregunta-actual">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-borde bg-superficie px-4 py-3 text-sm">
          <span className="font-semibold">Pregunta {indice + 1} de {activas.length}</span>
          <span className="text-secundario">Respondidas: {respondidas} / {activas.length}</span>
          <span className="font-mono">{tiempoMostrar}</span>
        </div>

        <article className="rounded-control border border-borde bg-superficie p-5">
          <p className="text-sm text-secundario">Unidad: {actual.unidad}</p>
          <h2 id="pregunta-actual" className="mt-2 text-lg font-semibold">{actual.enunciado}</h2>

          <ul className="mt-4 grid gap-2">
            {actual.opciones.map((opcion, idx) => {
              const marcada = seleccionadas[actual.id] === idx;
              return (
                <li key={idx}>
                  <button
                    type="button"
                    aria-pressed={marcada}
                    onClick={() => setSeleccionadas((prev) => ({ ...prev, [actual.id]: idx }))}
                    className="w-full min-h-toque rounded-control border border-borde px-4 py-2 text-start hover:underline aria-pressed:border-acento aria-pressed:bg-seleccion"
                  >
                    {opcion}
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
              className="min-h-toque rounded-control border border-borde px-4 py-2 font-medium disabled:opacity-50"
            >
              Anterior
            </button>
            {indice < activas.length - 1 && (
              <button
                type="button"
                onClick={() => setIndice((i) => Math.min(activas.length - 1, i + 1))}
                className="min-h-toque rounded-control border border-acento px-4 py-2 font-semibold text-acento"
              >
                Siguiente
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => void terminarExamen(activas, seleccionadas, segundosTranscurridos, minutosLimite > 0, false)}
            className="min-h-toque rounded-control border border-acento bg-seleccion px-5 py-2 font-semibold text-acento hover:underline"
          >
            Calificar examen
          </button>
        </div>
      </section>
    );
  }

  const pctTotal = ultimoResultado && ultimoResultado.total > 0
    ? Math.round((ultimoResultado.aciertos / ultimoResultado.total) * 100)
    : 0;

  return (
    <div className={`grid max-w-lectura gap-6 ${transicion}`}>
      <section className="rounded-control border border-borde bg-superficie p-5" aria-labelledby="resumen-examen">
        <h2 id="resumen-examen" className="text-xl font-semibold">Resultado del examen</h2>
        {tiempoAgotado && (
          <p className="mt-2 font-medium text-error">Se terminó el tiempo límite y el examen se calificó con tus respuestas hasta ese momento.</p>
        )}
        <p className="mt-2 text-2xl font-semibold">
          {ultimoResultado?.aciertos ?? 0} de {ultimoResultado?.total ?? 0} aciertos ({pctTotal} %)
        </p>
        <p className="mt-1 text-sm text-secundario">
          Duración: {formatearTiempo(ultimoResultado?.duracionSegundos ?? 0)}
        </p>
        <p role="status" className="mt-3 rounded-control bg-seleccion p-3 text-sm text-acento">
          {aviso || 'Examen calificado.'}
          {tarjetasAgregadas > 0 && (
            <>
              {' '}
              <a href="/repasar/" className="font-semibold underline underline-offset-4">Ir a repasar tarjetas</a>
            </>
          )}
        </p>

        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={iniciarExamen}
            className="min-h-toque rounded-control border border-acento bg-seleccion px-4 py-2 font-semibold text-acento"
          >
            Otro examen aleatorio
          </button>
          <button
            type="button"
            onClick={() => setFase('configurar')}
            className="min-h-toque rounded-control border border-borde px-4 py-2 font-medium"
          >
            Cambiar configuración
          </button>
        </div>
      </section>

      {ultimoResultado && ultimoResultado.porUnidad.length > 0 && (
        <section className="rounded-control border border-borde bg-superficie p-5" aria-labelledby="resultado-por-unidad">
          <h2 id="resultado-por-unidad" className="text-xl font-semibold">Resultado por unidad</h2>
          <div className="mt-3 overflow-x-auto" tabIndex={0} role="region" aria-label="Tabla de resultados por unidad">
            <table className="w-full border-collapse text-start text-sm">
              <thead>
                <tr className="border-b border-borde">
                  <th className="py-2 pe-4 font-semibold">Unidad</th>
                  <th className="py-2 pe-4 font-semibold">Aciertos</th>
                  <th className="py-2 font-semibold">Porcentaje</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borde">
                {ultimoResultado.porUnidad.map((u) => (
                  <tr key={u.leccion}>
                    <td className="py-2 pe-4">
                      <a href={`/${u.leccion}/`} className="text-acento underline underline-offset-4">{u.unidad}</a>
                    </td>
                    <td className="py-2 pe-4">{u.aciertos} / {u.total}</td>
                    <td className="py-2 font-semibold">{u.porcentaje} %</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {falladasResultado.length > 0 && (
        <section className="rounded-control border border-borde bg-superficie p-5" aria-labelledby="preguntas-falladas">
          <h2 id="preguntas-falladas" className="text-xl font-semibold">Preguntas para repasar ({falladasResultado.length})</h2>
          <ul className="mt-3 grid gap-4">
            {falladasResultado.map((pregunta) => {
              const elegida = seleccionadas[pregunta.id];
              return (
                <li key={pregunta.id} className="rounded-control border border-borde p-4">
                  <p className="text-xs text-secundario">{pregunta.unidad}</p>
                  <p className="mt-1 font-semibold">{pregunta.enunciado}</p>
                  <p className="mt-2 text-sm text-secundario">
                    Tu respuesta: {elegida !== undefined ? pregunta.opciones[elegida] : 'Sin responder'}
                  </p>
                  <p className="mt-1 text-sm font-medium text-acento">
                    Correcta: {pregunta.opciones[pregunta.correcta]}
                  </p>
                  <p className="mt-1 text-sm text-secundario">{pregunta.explicacion[pregunta.correcta]}</p>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
