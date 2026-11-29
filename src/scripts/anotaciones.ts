import { crearAncla, identificarParrafos, ubicarAncla, unirIntervalos } from '../lib/anclas';
import type { Ancla } from '../lib/anclas';
import { guardarNota, leerNotas } from '../lib/notas';
import type { Nota } from '../lib/notas';

const contenido = document.querySelector<HTMLElement>('[data-lectura]');
const panel = document.querySelector<HTMLElement>('[data-anotaciones]');
const acciones = document.querySelector<HTMLElement>('[data-acciones-nota]');
const editor = document.querySelector<HTMLDialogElement>('[data-editor-nota]');

if (contenido && panel && acciones && editor) {
  iniciar(contenido, panel, acciones, editor);
}

function iniciar(contenido: HTMLElement, panel: HTMLElement, acciones: HTMLElement, editor: HTMLDialogElement) {
  const parrafos = [...contenido.querySelectorAll<HTMLParagraphElement>('p:not([role])')];
  const textos = identificarParrafos(parrafos.map((parrafo) => parrafo.textContent ?? ''));
  const elementos = new Map(textos.map(({ id }, indice) => [id, parrafos[indice]]));
  const lista = panel.querySelector<HTMLUListElement>('[data-notas-leccion]')!;
  const estado = panel.querySelector<HTMLElement>('[data-estado-notas]')!;
  const formulario = editor.querySelector<HTMLFormElement>('[data-formulario-nota]')!;
  const error = editor.querySelector<HTMLElement>('[data-error-nota]')!;
  const leccion = panel.dataset.leccion!;
  let seleccion: Ancla | undefined;
  let editando: Ancla | undefined;
  let guardando = false;

  for (const [id, parrafo] of elementos) parrafo.id ||= id;

  function ocultar() {
    seleccion = undefined;
    acciones.hidden = true;
  }

  function detectar() {
    const actual = window.getSelection();
    if (!actual || actual.rangeCount !== 1 || actual.isCollapsed || editor.open) return;

    const rango = actual.getRangeAt(0);
    const indice = parrafos.findIndex((parrafo) => parrafo.contains(rango.startContainer) && parrafo.contains(rango.endContainer));
    if (indice < 0) {
      ocultar();
      return;
    }

    const previo = document.createRange();
    previo.selectNodeContents(parrafos[indice]);
    previo.setEnd(rango.startContainer, rango.startOffset);
    const inicio = previo.toString().length;
    seleccion = crearAncla(textos[indice], inicio, inicio + rango.toString().length);
    acciones.hidden = !seleccion;
  }

  function pintar(notas: Nota[]) {
    const marcas = new Map<string, { inicio: number; fin: number }[]>();
    lista.replaceChildren();

    for (const nota of notas) {
      const ubicacion = ubicarAncla(nota.ancla, textos);
      const elemento = document.createElement('li');
      elemento.className = 'break-words py-3';
      const cita = document.createElement(ubicacion ? 'a' : 'span');
      cita.textContent = nota.ancla.cita;
      cita.className = 'text-sm text-acento';
      if (ubicacion && cita instanceof HTMLAnchorElement) {
        cita.href = `#${elementos.get(ubicacion.id)!.id}`;
        cita.classList.add('underline');
        const intervalos = marcas.get(ubicacion.id) ?? [];
        intervalos.push(ubicacion);
        marcas.set(ubicacion.id, intervalos);
      }
      const texto = document.createElement('p');
      texto.textContent = nota.nota;
      texto.className = 'mt-1 whitespace-pre-wrap text-sm';
      elemento.append(cita, texto);
      lista.append(elemento);
    }

    for (const [id, parrafo] of elementos) {
      for (const marca of parrafo.querySelectorAll('mark[data-subrayado]')) marca.replaceWith(...marca.childNodes);
      parrafo.normalize();
      const intervalos = marcas.get(id);
      if (intervalos) marcarParrafo(parrafo, unirIntervalos(intervalos));
    }

    return notas.length;
  }

  async function cargar() {
    try {
      const total = pintar(await leerNotas(leccion));
      estado.textContent = total ? '' : 'Aún no hay notas ni subrayados.';
    } catch {
      estado.textContent = 'No se pudieron abrir los apuntes en este navegador.';
    }
  }

  async function guardar(ancla: Ancla, nota: string) {
    if (guardando) return;
    guardando = true;
    const registro: Nota = {
      id: crypto.randomUUID(),
      leccion,
      titulo: panel.dataset.titulo!,
      materia: panel.dataset.materia!,
      ancla,
      nota,
      color: 'acento',
      fecha: new Date().toISOString(),
    };

    try {
      await guardarNota(registro);
      window.getSelection()?.removeAllRanges();
      ocultar();
      if (editor.open) editor.close();
      await cargar();
      estado.textContent = nota ? 'Nota guardada.' : 'Subrayado guardado.';
    } catch {
      const destino = editor.open ? error : estado;
      destino.textContent = 'No se pudo guardar. Intenta nuevamente.';
    } finally {
      guardando = false;
    }
  }

  document.addEventListener('selectionchange', detectar);
  document.addEventListener('pointerdown', (evento) => {
    if (evento.target instanceof Node && !acciones.contains(evento.target) && !editor.contains(evento.target)) ocultar();
  });
  document.addEventListener('keydown', (evento) => {
    if (evento.key === 'Escape') ocultar();
  });
  acciones.addEventListener('mousedown', (evento) => evento.preventDefault());
  acciones.querySelector('[data-ocultar-nota]')?.addEventListener('click', ocultar);
  acciones.querySelector('[data-subrayar]')?.addEventListener('click', () => {
    if (seleccion) void guardar(seleccion, '');
  });
  acciones.querySelector('[data-abrir-nota]')?.addEventListener('click', () => {
    if (!seleccion) return;
    editando = seleccion;
    formulario.reset();
    error.textContent = '';
    editor.querySelector<HTMLElement>('[data-cita-nota]')!.textContent = editando.cita;
    ocultar();
    editor.showModal();
    editor.querySelector('textarea')?.focus();
  });
  editor.querySelector('[data-cancelar-nota]')?.addEventListener('click', () => editor.close());
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const nota = String(new FormData(formulario).get('nota') ?? '').trim();
    if (editando && nota) void guardar(editando, nota);
  });

  window.addEventListener('pageshow', cargar);
}

function marcarParrafo(parrafo: HTMLElement, intervalos: { inicio: number; fin: number }[]) {
  const recorrido = document.createTreeWalker(parrafo, NodeFilter.SHOW_TEXT);
  const partes: { nodo: Text; inicio: number; fin: number }[] = [];
  let inicio = 0;
  while (recorrido.nextNode()) {
    const nodo = recorrido.currentNode as Text;
    const fin = inicio + nodo.length;
    partes.push({ nodo, inicio, fin });
    inicio = fin;
  }

  for (const parte of partes) {
    for (const intervalo of [...intervalos].reverse()) {
      const desde = Math.max(intervalo.inicio, parte.inicio);
      const hasta = Math.min(intervalo.fin, parte.fin);
      if (desde >= hasta) continue;

      const marca = document.createElement('mark');
      marca.dataset.subrayado = '';
      marca.className = 'bg-seleccion text-texto underline decoration-acento';
      const rango = document.createRange();
      rango.setStart(parte.nodo, desde - parte.inicio);
      rango.setEnd(parte.nodo, hasta - parte.inicio);
      rango.surroundContents(marca);
    }
  }
}
