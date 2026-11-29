type Resultado = { url: string; meta: { title?: string; materia?: string; tipo?: string } };
type Buscador = {
  options(configuracion: { noWorker: boolean }): Promise<void>;
  search(consulta: string): Promise<{ results: { data(): Promise<Resultado> }[] }>;
};

const formulario = document.querySelector<HTMLFormElement>('[data-busqueda]');
const campo = document.querySelector<HTMLInputElement>('[data-campo-busqueda]');
const estado = document.querySelector<HTMLElement>('[data-estado-busqueda]');
const lista = document.querySelector<HTMLOListElement>('[data-resultados-busqueda]');
const rutaIndice = '/pagefind/pagefind.js';

if (formulario && campo && estado && lista) iniciar(formulario, campo, estado, lista);

async function cargarBuscador() {
  const modulo: Buscador = await import(/* @vite-ignore */ rutaIndice);
  await modulo.options({ noWorker: true });
  return modulo;
}

function iniciar(formulario: HTMLFormElement, campo: HTMLInputElement, estado: HTMLElement, lista: HTMLOListElement) {
  let buscador: Promise<Buscador> | undefined;
  let revision = 0;
  let espera = 0;

  async function buscar() {
    const actual = ++revision;
    const consulta = campo.value.trim();
    lista.replaceChildren();
    if (!consulta) {
      estado.textContent = 'Escribe un tema para buscar.';
      return;
    }

    estado.textContent = 'Buscando…';
    try {
      buscador ??= cargarBuscador().catch((error: unknown) => {
        buscador = undefined;
        throw error;
      });
      const { results } = await (await buscador).search(consulta);
      const resultados = await Promise.all(results.slice(0, 30).map((resultado) => resultado.data()));
      if (revision !== actual) return;

      for (const { url, meta } of resultados) {
        const destino = new URL(url, window.location.origin);
        if (destino.origin !== window.location.origin || !meta.title) continue;
        const elemento = document.createElement('li');
        elemento.className = 'py-3 break-words';
        const enlace = document.createElement('a');
        enlace.href = destino.href;
        enlace.className = 'inline-flex min-h-toque items-center text-acento underline underline-offset-4';
        enlace.textContent = meta.title;
        const materia = document.createElement('p');
        materia.className = 'text-sm text-secundario';
        materia.textContent = [meta.tipo, meta.materia].filter(Boolean).join(' · ');
        elemento.append(enlace, materia);
        lista.append(elemento);
      }
      const total = lista.childElementCount;
      estado.textContent = total === 0 ? 'No hay resultados para esa búsqueda.'
        : total === 1 ? '1 resultado.' : `${total} resultados.`;
    } catch {
      if (revision === actual) estado.textContent = 'La búsqueda no está disponible. Intenta de nuevo.';
    }
  }

  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    window.clearTimeout(espera);
    const url = new URL(window.location.href);
    url.search = '';
    if (campo.value.trim()) url.searchParams.set('q', campo.value.trim());
    history.replaceState(null, '', url);
    void buscar();
  });

  campo.addEventListener('input', () => {
    revision++;
    window.clearTimeout(espera);
    espera = window.setTimeout(buscar, 180);
  });

  const parametros = new URLSearchParams(window.location.search);
  campo.value = parametros.get('q')?.slice(0, 160) ?? '';
  if (parametros.has('atajo')) campo.focus();
  void buscar();
}
