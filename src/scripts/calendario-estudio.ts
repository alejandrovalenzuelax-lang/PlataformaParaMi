import { diaLocal } from '../lib/inicio';
import type { LeccionCatalogo } from '../lib/inicio';
import { lugarDeLeccion, propuestaDeHoy, repartirPlan, semanaDe, semanasDelMes, sumarMeses } from '../lib/plan-estudio';
import type { DiaPlan, LeccionDelDia, LeccionPlan, Propuesta, RegistroLectura, Reparto } from '../lib/plan-estudio';
import { clavePreferencias, leerPreferencias } from '../lib/preferencias';

type Datos = { plan: LeccionPlan[]; inicio: string; minutosPorDia: number; minutosRepaso: number };

const formato = (opciones: Intl.DateTimeFormatOptions) => {
  const formateador = new Intl.DateTimeFormat('es-MX', { ...opciones, timeZone: 'UTC' });
  return (fecha: string) => formateador.format(new Date(`${fecha}T12:00:00Z`));
};
const fechaLarga = formato({ weekday: 'long', day: 'numeric', month: 'long' });
const fechaSinDia = formato({ day: 'numeric', month: 'long' });
const fechaCompleta = formato({ day: 'numeric', month: 'long', year: 'numeric' });
const fechaCorta = formato({ day: 'numeric', month: 'short' });
const diaCorto = formato({ weekday: 'short' });
const nombreMes = formato({ month: 'long', year: 'numeric' });

function crear<E extends keyof HTMLElementTagNameMap>(etiqueta: E, clase = '', ...hijos: (Node | string)[]) {
  const elemento = document.createElement(etiqueta);
  if (clase) elemento.className = clase;
  elemento.append(...hijos);
  return elemento;
}

function enlace(url: string, clase: string, ...hijos: (Node | string)[]) {
  const elemento = crear('a', clase, ...hijos);
  elemento.href = url;
  return elemento;
}

const soloLector = (texto: string) => crear('span', 'sr-only', texto);

const raiz = document.querySelector<HTMLElement>('[data-calendario]');
const parte = <T extends HTMLElement>(selector: string) => raiz!.querySelector<T>(selector)!;
const datos = raiz ? (JSON.parse(raiz.dataset.calendario!) as Datos) : null;

let reparto: Reparto | null = null;
/** Mes que eligió la persona. `null` mientras no navegue: se muestra el de hoy. */
let mesElegido: string | null = null;

/**
 * Pinta el calendario y devuelve lo que toca hoy, para que «Hoy te toca» diga lo mismo.
 * Con `registros` en `null` (sin acceso al avance guardado) muestra el plan sin marcas.
 */
export function pintarCalendario(registros: RegistroLectura[] | null, catalogo: LeccionCatalogo[]): Propuesta | null {
  if (!raiz || !datos) return null;
  const { diasEstudio } = leerPreferencias();
  reparto = repartirPlan({
    ...datos,
    registros: registros ?? [],
    hoy: diaLocal(new Date()),
    diasEstudio,
    buscarFuera(id) {
      const leccion = catalogo.find((actual) => actual.id === id);
      return leccion && { id, titulo: leccion.titulo, minutos: null, fase: null, para: 'La empezaste fuera del plan. Al terminarla, el plan sigue donde iba.', ...lugarDeLeccion(id) };
    },
  });
  const propuesta = propuestaDeHoy(reparto);
  for (const casilla of raiz.querySelectorAll<HTMLInputElement>('[data-dias-estudio] input')) {
    casilla.checked = diasEstudio.includes(Number(casilla.value));
  }
  pintarResumen(reparto, registros !== null);
  pintarHoy(reparto, propuesta);
  pintarSemana(reparto);
  pintarMes(reparto);
  pintarFases(reparto);
  return propuesta;
}

function pintarResumen({ leidas, total, termina }: Reparto, conAvance: boolean) {
  parte('[data-resumen-plan]').textContent = !conAvance
    ? `${total} lecciones. Tu avance no está disponible en este navegador.`
    : termina
      ? `${leidas} de ${total} lecciones leídas. A este ritmo terminas el ${fechaCompleta(termina)}.`
      : `${leidas} de ${total} lecciones leídas.`;
}

function estadoDe({ estado, porcentaje }: LeccionDelDia) {
  if (estado === 'pendiente') return null;
  const icono = parte<HTMLTemplateElement>(`[data-icono="${estado}"]`).content.cloneNode(true);
  const [color, texto] = estado === 'leida' ? ['text-exito', 'Leída'] : ['text-acento', `En curso, ${porcentaje} %`];
  return crear('span', `inline-flex items-center gap-1 font-medium ${color}`, icono, texto);
}

const enlaceTemario = ({ materia, urlTemario }: LeccionPlan) =>
  enlace(urlTemario, 'enlace inline-flex min-h-6 items-center', soloLector('Temario de '), materia);

/** Título con enlace a la lección; debajo, su materia, su tiempo y su estado. */
function bloqueLeccion(actual: LeccionDelDia, compacto = false) {
  const { leccion } = actual;
  const detalle = crear('p', `flex flex-wrap items-center gap-x-2.5 text-sm text-secundario ${compacto ? '' : 'mt-0.5'}`, enlaceTemario(leccion));
  if (leccion.minutos) detalle.append(crear('span', 'tabular-nums', `${leccion.minutos} min`));
  const estado = estadoDe(actual);
  if (estado) detalle.append(estado);
  return crear('div', 'min-w-0',
    enlace(leccion.url, `font-medium text-texto underline-offset-4 hover:text-acento hover:underline ${compacto ? 'line-clamp-3 text-sm leading-snug' : 'leading-snug'}`, leccion.titulo),
    detalle);
}

function bloqueRepaso({ practica }: DiaPlan, compacto = false) {
  const enlaces = crear('p', `flex flex-wrap items-center gap-x-2.5 text-sm text-secundario ${compacto ? '' : 'mt-0.5'}`,
    enlace('/repasar/', 'enlace inline-flex min-h-6 items-center', 'Tarjetas'));
  if (practica) enlaces.append(enlace(practica.urlPractica, 'enlace inline-flex min-h-6 items-center', `Práctica de ${practica.materia}`));
  enlaces.append(crear('span', 'tabular-nums', `${datos!.minutosRepaso} min`));
  return crear('div', 'min-w-0', crear('p', `font-medium text-texto ${compacto ? 'text-sm leading-snug' : 'leading-snug'}`, 'Repaso'), enlaces);
}

function contenidoDia(dia: DiaPlan, compacto = false) {
  const bloques = dia.lecciones.map((leccion) => bloqueLeccion(leccion, compacto));
  if (dia.tipo === 'repaso') bloques.push(bloqueRepaso(dia, compacto));
  return bloques;
}

function pintarHoy({ dia, hoy, inicio, enCurso }: Reparto, propuesta: Propuesta) {
  const actual = dia(hoy);
  const contenido: Node[] = [crear('p', 'text-sm text-secundario first-letter:uppercase', fechaLarga(hoy))];
  const texto = (mensaje: string) => contenido.push(crear('p', 'mt-3 text-texto', mensaje));

  const presentar = (leccion: LeccionPlan, boton: string, avance?: LeccionDelDia) => {
    contenido.push(crear('p', 'mt-3 text-xl font-semibold leading-snug text-texto text-balance', leccion.titulo));
    if (leccion.para) contenido.push(crear('p', 'mt-1.5 text-secundario', leccion.para));
    const detalle = crear('p', 'mt-2 flex flex-wrap items-center gap-x-2.5 text-sm text-secundario', crear('span', '', leccion.materia));
    if (leccion.minutos) detalle.append(crear('span', 'tabular-nums', `${leccion.minutos} min`));
    const estado = avance && estadoDe(avance);
    if (estado) detalle.append(estado);
    contenido.push(detalle, crear('div', 'mt-4 flex flex-wrap items-center gap-x-5 gap-y-2',
      enlace(leccion.url, 'btn btn-primario', boton, soloLector(`: ${leccion.titulo}`)),
      enlace(leccion.urlTemario, 'enlace inline-flex min-h-toque items-center text-sm font-medium', `Temario de ${leccion.materia}`)));
  };

  switch (propuesta.tipo) {
    case 'continuar':
    case 'empezar': {
      const avance = actual.lecciones.find(({ leccion }) => leccion.id === propuesta.leccion.id);
      presentar(propuesta.leccion, propuesta.tipo === 'continuar' ? 'Continuar lección' : 'Abrir lección', avance);
      break;
    }
    case 'antes':
      texto(`El plan empieza el ${fechaLarga(inicio)}. Si quieres adelantar, esta es la primera:`);
      presentar(propuesta.leccion, 'Abrir lección');
      break;
    case 'listo':
      texto('Ya cumpliste con lo de hoy. Si quieres seguir, esta es la próxima:');
      presentar(propuesta.leccion, 'Adelantar lección');
      break;
    case 'libre':
      texto('Hoy es día libre. Si quieres adelantar, sigue esta:');
      presentar(propuesta.leccion, 'Adelantar lección');
      break;
    case 'repaso': {
      contenido.push(
        crear('p', 'mt-3 text-xl font-semibold leading-snug text-texto', 'Día de repaso'),
        crear('p', 'mt-1.5 text-secundario', 'Recuerda lo de la semana con tus tarjetas y una práctica corta.'),
        crear('p', 'mt-2 text-sm text-secundario tabular-nums', `${datos!.minutosRepaso} min`),
      );
      const acciones = crear('div', 'mt-4 flex flex-wrap items-center gap-3', enlace('/repasar/', 'btn btn-primario', 'Repasar tarjetas'));
      if (propuesta.practica) acciones.append(enlace(propuesta.practica.urlPractica, 'btn btn-secundario', `Practicar ${propuesta.practica.materia}`));
      contenido.push(acciones);
      break;
    }
    case 'terminado':
      texto('Terminaste el plan. Repasa tus tarjetas para no olvidar lo aprendido.');
      contenido.push(crear('div', 'mt-4', enlace('/repasar/', 'btn btn-primario', 'Repasar tarjetas')));
  }

  // Lo demás de hoy: lo que ya se leyó y la segunda lección corta, si la hay.
  const principal = 'leccion' in propuesta ? propuesta.leccion.id : null;
  const resto = actual.lecciones.filter(({ leccion }) => leccion.id !== principal).map((leccion) => bloqueLeccion(leccion));
  if (enCurso && actual.tipo === 'repaso') resto.push(bloqueRepaso(actual));
  if (resto.length) {
    contenido.push(crear('div', 'mt-5 grid gap-3 border-t border-borde pt-4', crear('p', 'text-sm font-medium text-secundario', 'También hoy'), ...resto));
  }
  const panel = parte('[data-calendario-hoy]');
  panel.classList.remove('min-h-48');
  panel.replaceChildren(...contenido);
}

function filaDia(dia: DiaPlan, hoy: string) {
  const esHoy = dia.fecha === hoy;
  const etiqueta = crear('time', 'flex flex-col text-sm text-secundario',
    crear('span', 'sr-only', fechaLarga(dia.fecha)),
    // "lun" y el número se leen juntos en la línea anterior.
    ...[crear('span', '', diaCorto(dia.fecha)), crear('span', `text-lg leading-tight tabular-nums ${esHoy ? 'font-semibold text-acento' : 'text-texto'}`, String(Number(dia.fecha.slice(8))))]
      .map((visible) => { visible.setAttribute('aria-hidden', 'true'); return visible; }));
  etiqueta.dateTime = dia.fecha;
  if (esHoy) etiqueta.append(crear('span', 'font-semibold text-acento', 'Hoy'));

  const bloques = contenidoDia(dia);
  const vacio = dia.tipo === 'pasado' ? 'Sin lección' : dia.tipo === 'estudio' ? 'Sin pendientes' : 'Libre';
  const fila = crear('li', 'grid grid-cols-[3.5rem_minmax(0,1fr)] gap-3 py-3', etiqueta,
    crear('div', 'grid min-w-0 content-center gap-3', ...(bloques.length ? bloques : [crear('p', 'text-sm text-secundario', vacio)])));
  fila.dataset.fecha = dia.fecha;
  if (esHoy) fila.setAttribute('aria-current', 'date');
  return fila;
}

function pintarSemana({ dia, hoy, inicio }: Reparto) {
  const semana = semanaDe(hoy > inicio ? hoy : inicio);
  parte('#calendario-semana').textContent = semana.includes(hoy) ? 'Esta semana' : `Primera semana: del ${fechaSinDia(semana[0])} al ${fechaSinDia(semana[6])}`;
  const lista = parte('[data-calendario-semana]');
  lista.classList.remove('min-h-96');
  lista.replaceChildren(...semana.map((fecha) => filaDia(dia(fecha), hoy)));
}

function celdaDia(dia: DiaPlan, mes: string, hoy: string) {
  const esHoy = dia.fecha === hoy;
  const delMes = dia.fecha.startsWith(mes);
  const celda = crear('td', `h-24 border border-borde p-2 align-top ${esHoy ? 'bg-seleccion' : delMes ? 'bg-superficie' : ''}`);
  if (!delMes) return celda;
  const numero = crear('time', `text-sm tabular-nums ${esHoy ? 'font-semibold text-acento' : 'text-secundario'}`, String(Number(dia.fecha.slice(8))));
  numero.dateTime = dia.fecha;
  if (esHoy) {
    numero.append(' · Hoy');
    celda.setAttribute('aria-current', 'date');
  }
  celda.append(numero, crear('div', 'mt-1 grid gap-2.5', ...contenidoDia(dia, true)));
  celda.dataset.fecha = dia.fecha;
  return celda;
}

const limites = ({ primerDia, ultimoDia }: Reparto) => [primerDia.slice(0, 7), ultimoDia.slice(0, 7)];

function pintarMes(actual: Reparto) {
  const { dia, hoy } = actual;
  const [primero, ultimo] = limites(actual);
  const mes = mesElegido ?? hoy.slice(0, 7);
  parte('#calendario-mes').textContent = nombreMes(`${mes}-01`);

  const semanas = semanasDelMes(mes).map((semana) => semana.map(dia));
  parte('[data-calendario-mes]').replaceChildren(...semanas.map((semana) => crear('tr', '', ...semana.map((d) => celdaDia(d, mes, hoy)))));
  // Un día de la semana sin nada en todo el mes ocupa menos lugar.
  [...parte('[data-calendario-columnas]').children].forEach((columna, indice) => {
    const vacia = semanas.every((semana) => !semana[indice].fecha.startsWith(mes) || contenidoVacio(semana[indice]));
    columna.classList.toggle('w-16', vacia);
  });

  const conAlgo = semanas.flat().filter((d) => d.fecha.startsWith(mes) && !contenidoVacio(d));
  parte('[data-calendario-lista-mes]').replaceChildren(...(conAlgo.length
    ? conAlgo.map((d) => filaDia(d, hoy))
    : [crear('li', 'py-3 text-sm text-secundario', 'Este mes no tiene lecciones.')]));

  // `aria-disabled` y no `disabled`: así el foco no se pierde al llegar al último mes.
  for (const [boton, inactivo] of [['anterior', mes <= primero], ['siguiente', mes >= ultimo], ['hoy', mes === hoy.slice(0, 7)]] as const) {
    const elemento = parte(`[data-mes="${boton}"]`);
    elemento.setAttribute('aria-disabled', String(inactivo));
    elemento.classList.toggle('opacity-50', inactivo);
  }
}

const contenidoVacio = ({ tipo, lecciones }: DiaPlan) => tipo !== 'repaso' && lecciones.length === 0;

function pintarFases({ fase }: Reparto) {
  for (const elemento of raiz!.querySelectorAll<HTMLElement>('[data-fase]')) {
    const { total, leidas, desde, hasta } = fase(elemento.dataset.fase!);
    elemento.querySelector('progress')!.value = leidas;
    const rango = desde && hasta ? `Del ${fechaCorta(desde)} al ${fechaCorta(hasta)}. ` : '';
    elemento.querySelector('[data-detalle-fase]')!.textContent = `${rango}${leidas} de ${total} leídas`;
  }
}

if (raiz) {
  raiz.addEventListener('click', (evento) => {
    const boton = (evento.target as Element).closest<HTMLElement>('[data-mes]');
    if (!boton || !reparto || boton.getAttribute('aria-disabled') === 'true') return;
    const mes = mesElegido ?? reparto.hoy.slice(0, 7);
    mesElegido = boton.dataset.mes === 'hoy' ? null : sumarMeses(mes, boton.dataset.mes === 'anterior' ? -1 : 1);
    pintarMes(reparto);
    parte<HTMLDetailsElement>('[data-detalle-mes]').open = true;
  });

  parte('[data-dias-estudio]').addEventListener('change', (evento) => {
    const aviso = parte('[data-aviso-calendario]');
    const casillas = [...raiz.querySelectorAll<HTMLInputElement>('[data-dias-estudio] input')];
    const diasEstudio = casillas.filter(({ checked }) => checked).map(({ value }) => Number(value));
    if (!diasEstudio.length) {
      (evento.target as HTMLInputElement).checked = true;
      aviso.textContent = 'Deja al menos un día de estudio.';
      return;
    }
    try {
      localStorage.setItem(clavePreferencias, JSON.stringify({ ...leerPreferencias(), diasEstudio }));
      aviso.textContent = 'Listo: el plan se acomodó a tus días.';
    } catch {
      aviso.textContent = 'Este navegador no dejó guardar tus días.';
    }
    raiz.dispatchEvent(new CustomEvent('cambio-dias-estudio', { bubbles: true }));
  });
}
