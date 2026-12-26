import { diasHasta } from '../lib/fechas-cursos';
import { avancePorGrupo, calcularRacha, diaLocal, siguienteLeccion } from '../lib/inicio';
import type { LeccionCatalogo } from '../lib/inicio';
import type { Propuesta } from '../lib/plan-estudio';
import { leerAvance, leerDiasEstudio, leerRegistrosProgreso, tarjetasPendientes } from '../lib/progreso';
import { pintarCalendario } from './calendario-estudio';

const raiz = document.querySelector<HTMLElement>('[data-inicio]');
if (raiz) {
  const catalogo = JSON.parse(raiz.dataset.catalogo ?? '[]') as LeccionCatalogo[];
  mostrarCierres(raiz);
  const mostrar = () => void mostrarEstudio(raiz, catalogo);
  window.addEventListener('pageshow', mostrar);
  raiz.addEventListener('cambio-dias-estudio', mostrar);
  // Si la página quedó abierta de un día para otro, el plan se pone al día al volver.
  let dia = diaLocal(new Date());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || dia === diaLocal(new Date())) return;
    dia = diaLocal(new Date());
    mostrar();
  });
}

function mostrarCierres(raiz: HTMLElement) {
  const ahora = new Date();
  let visibles = 0;
  for (const elemento of raiz.querySelectorAll<HTMLElement>('[data-cierre]')) {
    const dias = diasHasta(elemento.dataset.cierre!, ahora);
    elemento.hidden = !(dias >= 0 && dias <= 14);
    if (!elemento.hidden) visibles++;
  }
  raiz.querySelector<HTMLElement>('[data-sin-cierres]')!.hidden = visibles > 0;
}

function enlace(texto: string, url: string) {
  const elemento = document.createElement('a');
  elemento.href = url;
  elemento.textContent = texto;
  elemento.className = 'enlace font-semibold';
  return elemento;
}

/** Lo mismo que propone el calendario, en una línea. `null` cuando el plan ya se terminó. */
function textoPropuesta(propuesta: Propuesta | null): (Node | string)[] | null {
  if (!propuesta || propuesta.tipo === 'terminado') return null;
  if (propuesta.tipo === 'repaso') {
    const { practica } = propuesta;
    return ['Toca repaso: ', enlace('tus tarjetas', '/repasar/'), ...(practica ? [' y ', enlace(`práctica de ${practica.materia}`, practica.urlPractica)] : [])];
  }
  const inicio = {
    continuar: 'Continúa: ', empezar: 'Empieza: ', antes: 'Empieza: ',
    listo: 'Listo por hoy. Sigue: ', libre: 'Hoy es día libre. Para adelantar: ',
  }[propuesta.tipo];
  return [inicio, enlace(propuesta.leccion.titulo, propuesta.leccion.url)];
}

async function mostrarEstudio(raiz: HTMLElement, catalogo: LeccionCatalogo[]) {
  const siguiente = raiz.querySelector<HTMLElement>('[data-siguiente]')!;
  const tarjetas = raiz.querySelector<HTMLAnchorElement>('[data-tarjetas-hoy]')!;
  const racha = raiz.querySelector<HTMLElement>('[data-racha]')!;
  const grupos = raiz.querySelectorAll<HTMLElement>('[data-avance-grupo]');
  const bloqueEnCurso = raiz.querySelector<HTMLElement>('[data-bloque-en-curso]');
  const listaEnCurso = raiz.querySelector<HTMLElement>('[data-lista-en-curso]');

  try {
    const [registros, avance, dias, pendientes] = await Promise.all([
      leerRegistrosProgreso(), leerAvance(), leerDiasEstudio(), tarjetasPendientes(),
    ]);

    const delPlan = textoPropuesta(pintarCalendario(registros, catalogo));
    const propuesta = siguienteLeccion(catalogo, registros);
    if (delPlan) {
      siguiente.replaceChildren(...delPlan);
    } else if (propuesta) {
      siguiente.replaceChildren(propuesta.continuar ? 'Continúa: ' : 'Empieza: ', enlace(propuesta.leccion.titulo, propuesta.leccion.url));
    } else {
      siguiente.textContent = catalogo.length ? 'Terminaste todas las lecciones. Toca repasar.' : 'Aún no hay lecciones.';
    }

    tarjetas.textContent = pendientes.length === 0 ? 'No tienes tarjetas por repasar hoy'
      : pendientes.length === 1 ? 'Repasar 1 tarjeta de hoy' : `Repasar ${pendientes.length} tarjetas de hoy`;

    const dias_seguidos = calcularRacha(dias, diaLocal(new Date()));
    racha.textContent = dias_seguidos === 0 ? 'Sin racha todavía: estudia hoy para empezar una.'
      : dias_seguidos === 1 ? 'Racha: 1 día' : `Racha: ${dias_seguidos} días seguidos`;

    const porGrupo = new Map(avancePorGrupo(catalogo, avance).map(({ grupo, porcentaje }) => [grupo, porcentaje]));
    const enCurso: { grupo: string; nombre: string; url: string; porcentaje: number }[] = [];

    for (const grupo of grupos) {
      const clave = grupo.dataset.avanceGrupo ?? '';
      const porcentaje = porGrupo.get(clave) ?? 0;
      grupo.querySelector<HTMLElement>('[data-porcentaje]')!.textContent = String(porcentaje);
      grupo.querySelector<HTMLProgressElement>('progress')!.value = porcentaje;
      if (porcentaje > 0 && porcentaje < 100) {
        enCurso.push({
          grupo: clave,
          nombre: grupo.dataset.nombreGrupo ?? clave,
          url: grupo.dataset.urlGrupo ?? '#',
          porcentaje,
        });
      }
    }

    if (bloqueEnCurso && listaEnCurso) {
      if (enCurso.length > 0) {
        bloqueEnCurso.hidden = false;
        const nodos = enCurso.map(({ grupo, nombre, url, porcentaje }) => {
          const li = document.createElement('li');
          li.className = 'grid gap-1.5';
          const fila = document.createElement('p');
          fila.className = 'flex items-baseline justify-between gap-2 text-sm';
          const a = document.createElement('a');
          a.href = url;
          a.className = 'font-medium text-texto hover:text-acento hover:underline underline-offset-4';
          a.textContent = nombre === grupo ? grupo : `${grupo} · ${nombre}`;
          const pct = document.createElement('span');
          pct.className = 'shrink-0 font-mono text-xs text-acento tabular-nums';
          pct.textContent = `Lectura: ${porcentaje} %`;
          fila.append(a, pct);
          const prog = document.createElement('progress');
          prog.max = 100;
          prog.value = porcentaje;
          prog.setAttribute('aria-label', `Lectura en curso de ${grupo}`);
          prog.className = 'block h-1.5 w-full overflow-hidden rounded-full';
          li.append(fila, prog);
          return li;
        });
        listaEnCurso.replaceChildren(...nodos);
      } else {
        bloqueEnCurso.hidden = true;
      }
    }
  } catch {
    pintarCalendario(null, catalogo);
    siguiente.textContent = 'Tu lectura no está disponible en este navegador.';
    racha.textContent = '';
  }
}
