import { useEffect, useMemo, useState } from 'react';
import {
  calcularDominioCatalogo,
  construirCalendario12Semanas,
  detectarMasDificil,
  META_ESTABILIDAD_DIAS,
  resumirPorGrupo,
} from '../../../lib/dominio';
import type {
  LeccionPanel,
  RegistroProgreso,
  RegistroRespuesta,
  RegistroTarjeta,
} from '../../../lib/dominio';
import { diaLocal } from '../../../lib/inicio';
import {
  leerDiasEstudio,
  leerRegistrosProgreso,
  leerRespuestas,
  leerTodasLasTarjetas,
} from '../../../lib/progreso';
import { usarReducirMovimiento } from '../usarReducirMovimiento';

interface Props {
  catalogo: LeccionPanel[];
}

export function PanelProgreso({ catalogo }: Props) {
  const reducirMovimiento = usarReducirMovimiento();
  const [progresos, setProgresos] = useState<RegistroProgreso[]>([]);
  const [respuestas, setRespuestas] = useState<RegistroRespuesta[]>([]);
  const [tarjetas, setTarjetas] = useState<RegistroTarjeta[]>([]);
  const [diasEstudio, setDiasEstudio] = useState<string[]>([]);
  const [cargando, setCargando] = useState(true);
  const [filtroGrupo, setFiltroGrupo] = useState<string>('todos');

  useEffect(() => {
    let activo = true;
    Promise.all([
      leerRegistrosProgreso(),
      leerRespuestas(),
      leerTodasLasTarjetas(),
      leerDiasEstudio(),
    ])
      .then(([p, r, t, d]) => {
        if (!activo) return;
        setProgresos(p);
        setRespuestas(r);
        setTarjetas(t);
        setDiasEstudio(d);
      })
      .catch(() => {
        // Sin datos previos en IndexedDB.
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, []);

  const hoy = useMemo(() => diaLocal(new Date()), []);
  const dominios = useMemo(
    () => calcularDominioCatalogo(catalogo, progresos, respuestas, tarjetas),
    [catalogo, progresos, respuestas, tarjetas],
  );
  const resumenGrupos = useMemo(() => resumirPorGrupo(dominios), [dominios]);
  const calendario = useMemo(
    () => construirCalendario12Semanas(diasEstudio, hoy),
    [diasEstudio, hoy],
  );
  const masDificil = useMemo(() => detectarMasDificil(dominios), [dominios]);

  const gruposDisponibles = useMemo(
    () => [...new Set(catalogo.map((l) => l.grupo))],
    [catalogo],
  );
  const dominiosFiltrados = useMemo(
    () => (filtroGrupo === 'todos' ? dominios : dominios.filter((d) => d.leccion.grupo === filtroGrupo)),
    [dominios, filtroGrupo],
  );

  const materiasResumen = resumenGrupos.filter((g) => g.tipo === 'materia');
  const caminosResumen = resumenGrupos.filter((g) => g.tipo === 'camino');
  const dominadasTotal = dominios.filter((d) => d.nivel === 'Dominada').length;
  const iniciadasTotal = dominios.filter((d) => d.nivel !== 'Sin iniciar').length;
  const transicion = reducirMovimiento ? '' : 'transition-opacity duration-150';

  return (
    <div className={`grid max-w-contenido gap-8 ${transicion}`}>
      <p role="status" className="text-sm font-medium text-secundario tabular-nums">
        {cargando
          ? 'Cargando tu historial guardado en este navegador...'
          : `${iniciadasTotal} de ${catalogo.length} lecciones iniciadas · ${dominadasTotal} dominadas · Racha actual: ${calendario.rachaActual} ${calendario.rachaActual === 1 ? 'día' : 'días'}.`}
      </p>

      <div className="grid min-w-0 gap-8 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1.2fr)] xl:items-start">
        <section className="seccion-abierta min-w-0" aria-labelledby="regla-dominio">
          <h2 id="regla-dominio" className="text-xl font-semibold text-texto">Cómo se calcula el dominio</h2>
          <p className="mt-2 max-w-lectura text-base leading-relaxed text-secundario">
            La plataforma mide dos señales distintas y las muestra por separado para no confundir recorrer una página con dominar un tema:
          </p>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div className="tarjeta min-w-0">
              <p className="font-semibold text-acento">Lectura</p>
              <p className="mt-1.5 text-sm leading-relaxed text-secundario">
                Mide hasta dónde bajaste en la página de cada lección. Sirve para saber dónde retomarla, pero no prueba que hayas entendido el tema. En una materia es el promedio de sus lecciones.
              </p>
            </div>

            <div className="tarjeta min-w-0">
              <p className="font-semibold text-dominio">Dominio (0 a 100 %)</p>
              <p className="mt-1.5 text-sm leading-relaxed text-secundario">
                Combina tres evidencias guardadas solo en tu navegador:
              </p>
              <ul className="mt-2 list-disc space-y-1 ps-5 text-sm leading-relaxed text-texto">
                <li><strong>40 % lectura:</strong> porcentaje leído de la lección.</li>
                <li><strong>30 % preguntas:</strong> porcentaje de aciertos en las preguntas respondidas.</li>
                <li><strong>30 % memoria FSRS:</strong> estabilidad promedio de tus tarjetas repasadas frente a una meta de {META_ESTABILIDAD_DIAS} días.</li>
              </ul>
            </div>
          </div>

          <p className="mt-3 text-sm text-secundario">
            Niveles de dominio: Sin iniciar (0 % sin actividad) · En inicio (1–39 %) · En progreso (40–74 %) · Dominada (75–100 %).
          </p>
        </section>

        <section className="seccion-abierta min-w-0" aria-labelledby="calendario-estudio">
        <h2 id="calendario-estudio" className="text-xl font-semibold text-texto">Calendario de estudio (últimas 12 semanas)</h2>
        <p className="mt-1.5 text-sm text-secundario tabular-nums">
          Estudiaste <strong className="text-texto">{calendario.diasEstudiadosEnPeriodo.length} de los últimos 84 días</strong> · Racha actual: <strong className="text-texto">{calendario.rachaActual} {calendario.rachaActual === 1 ? 'día' : 'días'}</strong> · Mejor racha: <strong className="text-texto">{calendario.rachaMaxima} {calendario.rachaMaxima === 1 ? 'día' : 'días'}</strong>.
        </p>

        <div
          className="mt-4 max-w-full overflow-x-auto rounded-control border border-borde bg-superficie p-4"
          tabIndex={0}
          role="region"
          aria-label="Cuadrícula de estudio de las últimas 12 semanas"
        >
          <div className="inline-grid grid-flow-col gap-2">
            {calendario.semanas.map((semana, idxSemana) => (
              <div key={semana[0]?.fecha ?? idxSemana} className="grid grid-rows-7 gap-1" role="group" aria-label={`Semana ${idxSemana + 1}`}>
                {semana.map((dia) => (
                  <span
                    key={dia.fecha}
                    role="img"
                    title={`${dia.fecha}: ${dia.estudiado ? 'estudiado' : 'sin estudio'}`}
                    aria-label={`${dia.fecha}: ${dia.estudiado ? 'estudiado' : 'sin estudio'}`}
                    className={
                      dia.estudiado
                        ? 'inline-block h-4 w-4 rounded-sm border border-acento bg-acento xl:h-5 xl:w-8 min-[100rem]:w-12'
                        : 'inline-block h-4 w-4 rounded-sm border border-borde bg-fondo xl:h-5 xl:w-8 min-[100rem]:w-12'
                    }
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        <p className="mt-2 text-sm text-secundario">
          Leyenda: recuadro relleno = día con estudio registrado; recuadro vacío = sin actividad.
        </p>

        <details className="mt-3 text-sm">
          <summary className="inline-flex min-h-toque cursor-pointer items-center font-medium text-acento underline underline-offset-4">
            Ver lista en texto de días estudiados ({calendario.diasEstudiadosEnPeriodo.length})
          </summary>
          {calendario.diasEstudiadosEnPeriodo.length > 0 ? (
            <ul className="mt-2 flex flex-wrap gap-2">
              {calendario.diasEstudiadosEnPeriodo.map((fecha) => (
                <li key={fecha} className="insignia font-mono">{fecha}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-secundario">Aún no hay días registrados en las últimas 12 semanas.</p>
          )}
        </details>
      </section>
      </div>

      <section className="seccion-abierta min-w-0" aria-labelledby="resumen-lectura-dominio">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="resumen-lectura-dominio" className="text-xl font-semibold text-texto">Lectura y dominio por grupo</h2>
          <details className="ayuda-metrica">
            <summary>¿Qué diferencia hay entre Dominio y Lectura?</summary>
            <div className="ayuda-metrica-panel">
              <p>
                <strong>Dominio</strong> (barra gruesa ciruela) reúne 40 % lectura, 30 % aciertos en preguntas y 30 % memoria de tarjetas.{' '}
                <strong>Lectura</strong> (barra delgada miel) solo registra cuánto bajaste en las páginas.
              </p>
            </div>
          </details>
        </div>

        <div className="mt-5 grid min-w-0 gap-6">
          <section className="tarjeta min-w-0" aria-labelledby="avance-materias">
            <h3 id="avance-materias" className="text-lg font-semibold text-texto">Materias</h3>
            <ul className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 min-[100rem]:grid-cols-6">
              {materiasResumen.map((g) => (
                <li key={g.grupo} className="border-b border-borde pb-3.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-sm">
                    <span className="font-mono font-semibold text-texto">{g.grupo}</span>
                    <span className="text-xs text-secundario tabular-nums">
                      {g.dominadas}/{g.totalLecciones} dominadas
                    </span>
                  </div>

                  <div className="mt-2 grid gap-1.5">
                    <div>
                      <div className="flex justify-between text-xs tabular-nums">
                        <span className="font-semibold text-dominio">Dominio</span>
                        <span className="font-semibold text-dominio">{g.dominioPromedio} %</span>
                      </div>
                      <progress
                        max={100}
                        value={g.dominioPromedio}
                        className="barra-dominio mt-1 block h-2 w-full"
                        aria-label={`Dominio promedio de ${g.grupo}: ${g.dominioPromedio} por ciento`}
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs tabular-nums text-secundario">
                        <span>Lectura</span>
                        <span>{g.avancePromedio} %</span>
                      </div>
                      <progress
                        max={100}
                        value={g.avancePromedio}
                        className="mt-1 block h-1 w-full accent-acento opacity-85"
                        aria-label={`Lectura promedio de ${g.grupo}: ${g.avancePromedio} por ciento`}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="tarjeta min-w-0" aria-labelledby="avance-caminos">
            <h3 id="avance-caminos" className="text-lg font-semibold text-texto">Caminos de la ruta</h3>
            <ul className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2 xl:grid-cols-4">
              {caminosResumen.map((g) => (
                <li key={g.grupo} className="max-xl:border-b max-xl:border-borde max-xl:pb-3.5 max-xl:last:border-b-0 max-xl:last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 text-sm">
                    <span className="font-semibold text-texto">{g.grupo}</span>
                    <span className="text-xs text-secundario tabular-nums">
                      {g.dominadas}/{g.totalLecciones} dominadas
                    </span>
                  </div>

                  <div className="mt-2 grid gap-1.5">
                    <div>
                      <div className="flex justify-between text-xs tabular-nums">
                        <span className="font-semibold text-dominio">Dominio</span>
                        <span className="font-semibold text-dominio">{g.dominioPromedio} %</span>
                      </div>
                      <progress
                        max={100}
                        value={g.dominioPromedio}
                        className="barra-dominio mt-1 block h-2 w-full"
                        aria-label={`Dominio promedio de ${g.grupo}: ${g.dominioPromedio} por ciento`}
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs tabular-nums text-secundario">
                        <span>Lectura</span>
                        <span>{g.avancePromedio} %</span>
                      </div>
                      <progress
                        max={100}
                        value={g.avancePromedio}
                        className="mt-1 block h-1 w-full accent-acento opacity-85"
                        aria-label={`Lectura promedio de ${g.grupo}: ${g.avancePromedio} por ciento`}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </section>

      <section className="seccion-abierta min-w-0" aria-labelledby="mas-dificil">
        <h2 id="mas-dificil" className="text-xl font-semibold text-texto">Lo que más te cuesta</h2>
        {masDificil.length > 0 ? (
          <ul className="mt-3 divide-y divide-borde border-y border-borde">
            {masDificil.map(({ dominio: item, motivo }) => (
              <li key={item.leccion.id} className="flex flex-wrap items-center justify-between gap-2 py-3.5">
                <div className="min-w-0">
                  <a href={item.leccion.url} className="enlace font-medium">
                    {item.leccion.titulo}
                  </a>
                  <p className="text-sm text-secundario">{item.leccion.grupo}</p>
                </div>
                <span className="insignia">{motivo}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 max-w-lectura text-sm leading-relaxed text-secundario">
            Todavía no hay lecciones con fallos u olvidos registrados. Conforme respondas preguntas y repases tarjetas, aquí verás tus prioridades de refuerzo.
          </p>
        )}
      </section>

      <section className="seccion-abierta min-w-0" aria-labelledby="dominio-por-leccion">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="dominio-por-leccion" className="text-xl font-semibold text-texto">Detalle por lección</h2>
          <label className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-medium text-secundario">Filtrar grupo:</span>
            <select
              value={filtroGrupo}
              onChange={(e) => setFiltroGrupo(e.target.value)}
              className="campo w-auto"
            >
              <option value="todos">Todos ({catalogo.length})</option>
              {gruposDisponibles.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-4 max-w-full overflow-x-auto rounded-control border border-borde bg-superficie" tabIndex={0} role="region" aria-label="Tabla de dominio por lección">
          <table className="w-full min-w-[36rem] border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-borde bg-superficie-alt text-secundario">
                <th className="px-3.5 py-2.5 font-semibold">Lección</th>
                <th className="px-3.5 py-2.5 font-semibold">Grupo</th>
                <th className="px-3.5 py-2.5 font-semibold">Lectura</th>
                <th className="px-3.5 py-2.5 font-semibold">Aciertos</th>
                <th className="px-3.5 py-2.5 font-semibold">Memoria FSRS</th>
                <th className="px-3.5 py-2.5 font-semibold">Dominio</th>
                <th className="px-3.5 py-2.5 font-semibold">Nivel</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borde tabular-nums">
              {dominiosFiltrados.map((item) => (
                <tr key={item.leccion.id}>
                  <td className="px-3.5 py-2.5">
                    <a href={item.leccion.url} className="enlace">{item.leccion.titulo}</a>
                  </td>
                  <td className="px-3.5 py-2.5 font-mono text-xs text-secundario">{item.leccion.grupo}</td>
                  <td className="px-3.5 py-2.5">{item.lectura} %</td>
                  <td className="px-3.5 py-2.5">
                    {item.intentos > 0 ? `${item.aciertos}/${item.intentos} (${item.aciertosPct} %)` : '—'}
                  </td>
                  <td className="px-3.5 py-2.5">
                    {item.estabilidadPromedio > 0 ? `${item.estabilidadPromedio} d (${item.memoriaPct} %)` : '—'}
                  </td>
                  <td className="px-3.5 py-2.5 font-semibold text-dominio">{item.dominio} %</td>
                  <td className="px-3.5 py-2.5 text-secundario">{item.nivel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
