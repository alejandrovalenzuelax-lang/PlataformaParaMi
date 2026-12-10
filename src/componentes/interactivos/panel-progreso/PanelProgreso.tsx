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
    <div className={`grid max-w-contenido gap-6 ${transicion}`}>
      <p role="status" className="text-sm text-secundario">
        {cargando
          ? 'Cargando tu historial guardado en este navegador...'
          : `${iniciadasTotal} de ${catalogo.length} lecciones iniciadas · ${dominadasTotal} dominadas · Racha actual: ${calendario.rachaActual} ${calendario.rachaActual === 1 ? 'día' : 'días'}.`}
      </p>

      <section className="rounded-control border border-borde bg-superficie p-5" aria-labelledby="regla-dominio">
        <h2 id="regla-dominio" className="text-xl font-semibold">Cómo se calcula el dominio</h2>
        <p className="mt-2 max-w-lectura text-sm text-secundario">
          Cada lección recibe un puntaje de 0 a 100 % combinando tres señales guardadas localmente en tu navegador:
        </p>
        <ul className="mt-2 list-disc space-y-1 ps-5 text-sm">
          <li><strong>40 % avance de lectura:</strong> porcentaje leído de la lección.</li>
          <li><strong>30 % práctica:</strong> porcentaje de aciertos en las preguntas respondidas de esa lección.</li>
          <li><strong>30 % memoria FSRS:</strong> estabilidad promedio de sus tarjetas repasadas frente a una meta de {META_ESTABILIDAD_DIAS} días.</li>
        </ul>
        <p className="mt-2 text-xs text-secundario">
          Niveles: Sin iniciar (0 % sin actividad) · En inicio (1–39 %) · En progreso (40–74 %) · Dominada (75–100 %).
        </p>
      </section>

      <section className="rounded-control border border-borde bg-superficie p-5" aria-labelledby="calendario-estudio">
        <h2 id="calendario-estudio" className="text-xl font-semibold">Calendario de estudio (últimas 12 semanas)</h2>
        <p className="mt-1 text-sm text-secundario">
          Estudiaste <strong>{calendario.diasEstudiadosEnPeriodo.length} de los últimos 84 días</strong> · Racha actual: <strong>{calendario.rachaActual} {calendario.rachaActual === 1 ? 'día' : 'días'}</strong> · Mejor racha: <strong>{calendario.rachaMaxima} {calendario.rachaMaxima === 1 ? 'día' : 'días'}</strong>.
        </p>

        <div
          className="mt-4 overflow-x-auto pb-2"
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
                        ? 'inline-block h-4 w-4 rounded-sm border border-acento bg-acento'
                        : 'inline-block h-4 w-4 rounded-sm border border-borde bg-fondo'
                    }
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        <p className="mt-2 text-xs text-secundario">
          Leyenda: recuadro relleno = día con estudio registrado; recuadro vacío = sin actividad.
        </p>

        <details className="mt-3 text-sm">
          <summary className="cursor-pointer text-acento underline underline-offset-4">
            Ver lista en texto de días estudiados ({calendario.diasEstudiadosEnPeriodo.length})
          </summary>
          {calendario.diasEstudiadosEnPeriodo.length > 0 ? (
            <ul className="mt-2 flex flex-wrap gap-2">
              {calendario.diasEstudiadosEnPeriodo.map((fecha) => (
                <li key={fecha} className="rounded-control border border-borde px-2 py-1 font-mono text-xs">{fecha}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-secundario">Aún no hay días registrados en las últimas 12 semanas.</p>
          )}
        </details>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-control border border-borde bg-superficie p-5" aria-labelledby="avance-materias">
          <h2 id="avance-materias" className="text-xl font-semibold">Avance por materia</h2>
          <ul className="mt-3 grid gap-3">
            {materiasResumen.map((g) => (
              <li key={g.grupo}>
                <p className="flex flex-wrap justify-between gap-2 text-sm">
                  <span className="font-semibold">{g.grupo}</span>
                  <span>Dominio {g.dominioPromedio} % · Lectura {g.avancePromedio} % ({g.dominadas}/{g.totalLecciones} dominadas)</span>
                </p>
                <progress max={100} value={g.dominioPromedio} className="mt-1 block w-full accent-acento" aria-label={`Dominio promedio de ${g.grupo}: ${g.dominioPromedio} por ciento`} />
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-control border border-borde bg-superficie p-5" aria-labelledby="avance-caminos">
          <h2 id="avance-caminos" className="text-xl font-semibold">Avance por camino de la ruta</h2>
          <ul className="mt-3 grid gap-3">
            {caminosResumen.map((g) => (
              <li key={g.grupo}>
                <p className="flex flex-wrap justify-between gap-2 text-sm">
                  <span className="font-semibold">{g.grupo}</span>
                  <span>Dominio {g.dominioPromedio} % · Lectura {g.avancePromedio} % ({g.dominadas}/{g.totalLecciones} dominadas)</span>
                </p>
                <progress max={100} value={g.dominioPromedio} className="mt-1 block w-full accent-acento" aria-label={`Dominio promedio de ${g.grupo}: ${g.dominioPromedio} por ciento`} />
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="rounded-control border border-borde bg-superficie p-5" aria-labelledby="mas-dificil">
        <h2 id="mas-dificil" className="text-xl font-semibold">Lo que más te cuesta</h2>
        {masDificil.length > 0 ? (
          <ul className="mt-3 divide-y divide-borde border-y border-borde">
            {masDificil.map(({ dominio: item, motivo }) => (
              <li key={item.leccion.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <a href={item.leccion.url} className="font-medium text-acento underline underline-offset-4">
                    {item.leccion.titulo}
                  </a>
                  <p className="text-xs text-secundario">{item.leccion.grupo}</p>
                </div>
                <span className="text-sm text-secundario">{motivo}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-secundario">
            Todavía no hay lecciones con fallos u olvidos registrados. Conforme respondas preguntas y repases tarjetas, aquí verás tus prioridades de refuerzo.
          </p>
        )}
      </section>

      <section className="rounded-control border border-borde bg-superficie p-5" aria-labelledby="dominio-por-leccion">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="dominio-por-leccion" className="text-xl font-semibold">Dominio por lección</h2>
          <label className="flex items-center gap-2 text-sm">
            <span>Filtrar grupo:</span>
            <select
              value={filtroGrupo}
              onChange={(e) => setFiltroGrupo(e.target.value)}
              className="min-h-toque rounded-control border border-borde bg-fondo px-3 py-1"
            >
              <option value="todos">Todos ({catalogo.length})</option>
              {gruposDisponibles.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Tabla de dominio por lección">
          <table className="w-full border-collapse text-start text-sm">
            <thead>
              <tr className="border-b border-borde">
                <th className="py-2 pe-4 font-semibold">Lección</th>
                <th className="py-2 pe-4 font-semibold">Grupo</th>
                <th className="py-2 pe-4 font-semibold">Lectura</th>
                <th className="py-2 pe-4 font-semibold">Aciertos</th>
                <th className="py-2 pe-4 font-semibold">Memoria FSRS</th>
                <th className="py-2 pe-4 font-semibold">Dominio</th>
                <th className="py-2 font-semibold">Nivel</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borde">
              {dominiosFiltrados.map((item) => (
                <tr key={item.leccion.id}>
                  <td className="py-2 pe-4">
                    <a href={item.leccion.url} className="text-acento underline underline-offset-4">{item.leccion.titulo}</a>
                  </td>
                  <td className="py-2 pe-4 text-secundario">{item.leccion.grupo}</td>
                  <td className="py-2 pe-4">{item.lectura} %</td>
                  <td className="py-2 pe-4">
                    {item.intentos > 0 ? `${item.aciertos}/${item.intentos} (${item.aciertosPct} %)` : '—'}
                  </td>
                  <td className="py-2 pe-4">
                    {item.estabilidadPromedio > 0 ? `${item.estabilidadPromedio} d (${item.memoriaPct} %)` : '—'}
                  </td>
                  <td className="py-2 pe-4 font-semibold">{item.dominio} %</td>
                  <td className="py-2 text-secundario">{item.nivel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
