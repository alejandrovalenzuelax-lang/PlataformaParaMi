import { leerNotas, notasMarkdown } from '../lib/notas';
import type { Nota } from '../lib/notas';

const formulario = document.querySelector<HTMLFormElement>('[data-buscar-apuntes]');
const lista = document.querySelector<HTMLUListElement>('[data-lista-apuntes]');
const estado = document.querySelector<HTMLElement>('[data-estado-apuntes]');
const exportar = document.querySelector<HTMLButtonElement>('[data-exportar-apuntes]');

if (formulario && lista && estado && exportar) iniciar(formulario, lista, estado, exportar);

function iniciar(formulario: HTMLFormElement, lista: HTMLUListElement, estado: HTMLElement, exportar: HTMLButtonElement) {
  let notas: Nota[] = [];

  function actualizar() {
    const campos = new FormData(formulario);
    const buscar = normalizar(String(campos.get('buscar') ?? ''));
    const materia = campos.get('materia');
    const visibles = notas.filter((nota) =>
      (!materia || nota.materia === materia) && normalizar(`${nota.titulo} ${nota.ancla.cita} ${nota.nota}`).includes(buscar),
    );

    lista.replaceChildren(...visibles.map((nota) => {
      const elemento = document.createElement('li');
      elemento.className = 'py-4 break-words';
      const titulo = document.createElement('h2');
      titulo.className = 'font-semibold';
      titulo.textContent = nota.titulo;

      if (/^(materias|ruta)\/[a-z0-9-]+\/[a-z0-9-]+$/.test(nota.leccion)) {
        const enlace = document.createElement('a');
        enlace.href = `/${nota.leccion}/#${encodeURIComponent(nota.ancla.parrafo)}`;
        enlace.className = 'text-acento underline underline-offset-4';
        enlace.textContent = nota.titulo;
        titulo.replaceChildren(enlace);
      }

      const meta = document.createElement('p');
      meta.className = 'text-sm text-secundario';
      meta.textContent = `${nota.materia} · ${nota.fecha.slice(0, 10)}`;
      const cita = document.createElement('blockquote');
      cita.className = 'mt-2 border-s-2 border-acento ps-3 text-secundario';
      cita.textContent = nota.ancla.cita;
      const texto = document.createElement('p');
      texto.className = 'mt-2 whitespace-pre-wrap';
      texto.textContent = nota.nota;
      elemento.append(titulo, meta, cita);
      if (nota.nota) elemento.append(texto);
      return elemento;
    }));

    estado.textContent = visibles.length === 1 ? '1 apunte' : visibles.length ? `${visibles.length} apuntes` : 'No hay apuntes para mostrar.';
    exportar.disabled = notas.length === 0;
  }

  async function cargar() {
    try {
      notas = await leerNotas();
      formulario.hidden = false;
      actualizar();
    } catch {
      estado.textContent = 'No se pudieron abrir los apuntes en este navegador.';
    }
  }

  formulario.addEventListener('submit', (evento) => evento.preventDefault());
  formulario.addEventListener('input', actualizar);
  exportar.addEventListener('click', () => {
    const archivo = new Blob([notasMarkdown(notas)], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(archivo);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = 'apuntes.md';
    enlace.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  window.addEventListener('pageshow', cargar);
}

function normalizar(texto: string) {
  return texto.toLocaleLowerCase('es-MX').normalize('NFD').replace(/\p{M}/gu, '').trim();
}
