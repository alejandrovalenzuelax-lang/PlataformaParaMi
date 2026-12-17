import { cambiarGuardado, convertirEnApunte, leerGuardadas } from '../lib/noticias-locales';
import type { Noticia } from '../lib/noticias';

const raiz = document.querySelector<HTMLElement>('[data-noticias]');
const fechaLocal = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeZone: 'America/Mexico_City' });

if (raiz) iniciar(raiz);

function iniciar(raiz: HTMLElement) {
  const botones = [...raiz.querySelectorAll<HTMLButtonElement>('[data-categoria]')];
  const panel = raiz.querySelector<HTMLElement>('[role="tabpanel"]')!;
  const mensaje = raiz.querySelector<HTMLElement>('[data-mensaje-noticias]')!;
  const lista = raiz.querySelector<HTMLUListElement>('[data-tarjetas-noticias]')!;
  const plantilla = raiz.querySelector<HTMLTemplateElement>('[data-tarjeta-noticia]')!;
  const lote: Noticia[] = JSON.parse(raiz.dataset.lote ?? '[]');
  let guardadas = new Map<string, Noticia>();
  const convertidas = new Set<string>();
  let disponible = true;
  let actual = 'todas';

  function dibujar() {
    const noticias = actual === 'guardadas' ? [...guardadas.values()].sort((a, b) => b.fecha.localeCompare(a.fecha))
      : actual === 'todas' ? lote : lote.filter(({ categoria }) => categoria === actual);
    lista.replaceChildren(...noticias.map(tarjeta));
    if (actual === 'guardadas' && !disponible) mensaje.textContent = 'No se pudieron abrir las noticias guardadas.';
    else if (actual !== 'guardadas' && raiz.dataset.errorCarga === 'si') mensaje.textContent = 'No se pudo cargar el lote de noticias.';
    else if (noticias.length > 0) mensaje.textContent = '';
    else mensaje.textContent = actual === 'guardadas' ? 'Aún no hay noticias guardadas.'
      : actual === 'todas' ? 'Aún no hay noticias.' : 'Aún no hay noticias en esta categoría.';
  }

  function tarjeta(noticia: Noticia) {
    const elemento = plantilla.content.firstElementChild!.cloneNode(true) as HTMLElement;
    const estado = elemento.querySelector<HTMLElement>('[data-estado-noticia]')!;
    const leer = elemento.querySelector<HTMLAnchorElement>('[data-fuente-noticia]')!;
    const guardar = elemento.querySelector<HTMLButtonElement>('[data-guardar-noticia]')!;
    const apuntar = elemento.querySelector<HTMLButtonElement>('[data-apuntar-noticia]')!;

    elemento.querySelector('[data-titulo-noticia]')!.textContent = noticia.titulo;
    elemento.querySelector('[data-resumen-noticia]')!.textContent = noticia.resumen;
    elemento.querySelector('[data-meta-noticia]')!.textContent = `${noticia.fuente} · ${fechaLocal.format(new Date(noticia.fecha))}`;
    prepararEnlace(leer, noticia.url);
    mostrarImagen(elemento, noticia.imagen);

    if (noticia.tambien_en.length) {
      const mas = elemento.querySelector<HTMLElement>('[data-mas-noticia]')!;
      const alternativas = mas.querySelector('[data-alternativas-noticia]')!;
      mas.hidden = false;
      noticia.tambien_en.forEach(({ fuente, url }, indice) => {
        const enlace = document.createElement('a');
        enlace.target = '_blank';
        enlace.rel = 'noopener noreferrer';
        enlace.className = 'underline underline-offset-4';
        enlace.textContent = fuente;
        prepararEnlace(enlace, url);
        if (indice > 0) alternativas.append(', ');
        alternativas.append(enlace);
      });
    }

    function actualizarBotones() {
      const archivada = guardadas.has(noticia.url);
      guardar.textContent = archivada ? 'Quitar de guardadas' : 'Guardar';
      guardar.setAttribute('aria-pressed', String(archivada));
      apuntar.textContent = convertidas.has(noticia.url) ? 'Apunte creado' : 'Convertir en apunte';
      apuntar.disabled = convertidas.has(noticia.url);
    }

    guardar.addEventListener('click', async () => {
      guardar.disabled = true;
      try {
        if (await cambiarGuardado(noticia)) guardadas.set(noticia.url, noticia);
        else guardadas.delete(noticia.url);
        if (actual === 'guardadas' && !guardadas.has(noticia.url)) {
          const destino = elemento.nextElementSibling ?? elemento.previousElementSibling;
          elemento.remove();
          (destino?.querySelector('button') ?? panel).focus();
          mensaje.textContent = guardadas.size ? 'Noticia retirada de guardadas.' : 'Aún no hay noticias guardadas.';
        } else {
          estado.textContent = guardadas.has(noticia.url) ? 'Noticia guardada.' : 'Noticia retirada de guardadas.';
        }
      } catch {
        estado.textContent = 'No se pudo actualizar el guardado. Intenta nuevamente.';
      } finally {
        guardar.disabled = false;
        actualizarBotones();
      }
    });

    apuntar.addEventListener('click', async () => {
      apuntar.disabled = true;
      try {
        await convertirEnApunte(noticia);
        convertidas.add(noticia.url);
        estado.textContent = 'Apunte guardado en este navegador.';
      } catch {
        estado.textContent = 'No se pudo crear el apunte. Intenta nuevamente.';
      } finally {
        actualizarBotones();
      }
    });

    actualizarBotones();
    return elemento;
  }

  function activar(boton: HTMLButtonElement) {
    actual = boton.dataset.categoria!;
    for (const candidato of botones) {
      candidato.tabIndex = candidato === boton ? 0 : -1;
      candidato.setAttribute('aria-selected', String(candidato === boton));
    }
    panel.setAttribute('aria-labelledby', boton.id);
    dibujar();
  }

  for (const [indice, boton] of botones.entries()) {
    boton.addEventListener('click', () => activar(boton));
    boton.addEventListener('keydown', (evento) => {
      const destinos: Record<string, number> = {
        ArrowLeft: (indice + botones.length - 1) % botones.length,
        ArrowRight: (indice + 1) % botones.length,
        Home: 0,
        End: botones.length - 1,
      };
      const posicion = destinos[evento.key];
      if (posicion === undefined) return;
      evento.preventDefault();
      activar(botones[posicion]);
      botones[posicion].focus();
    });
  }

  async function cargarGuardadas() {
    try {
      guardadas = new Map((await leerGuardadas()).map((noticia) => [noticia.url, noticia]));
      disponible = true;
    } catch {
      disponible = false;
    }
    dibujar();
  }

  dibujar();
  void cargarGuardadas();
  window.addEventListener('pageshow', ({ persisted }) => { if (persisted) void cargarGuardadas(); });
}

/** La imagen se pide a su origen (no se copia al sitio). Si no carga, la tarjeta queda sin ella. */
function mostrarImagen(elemento: HTMLElement, imagen: Noticia['imagen']) {
  const figura = elemento.querySelector<HTMLElement>('[data-figura-noticia]')!;
  if (!imagen) return figura.remove();
  try {
    const origen = new URL(imagen.url);
    if (origen.protocol !== 'https:' || origen.username || origen.password) return figura.remove();
    const foto = figura.querySelector<HTMLImageElement>('[data-imagen-noticia]')!;
    foto.addEventListener('error', () => figura.remove(), { once: true });
    foto.alt = imagen.alt;
    foto.src = origen.href;
    figura.querySelector('[data-credito-noticia]')!.textContent = imagen.credito;
    figura.hidden = false;
  } catch {
    figura.remove();
  }
}

function prepararEnlace(enlace: HTMLAnchorElement, url: string) {
  try {
    const destino = new URL(url);
    if (['http:', 'https:'].includes(destino.protocol) && !destino.username && !destino.password) {
      enlace.href = destino.href;
    }
  } catch {
    // Si ya no es válido, el texto de la fuente sigue visible.
  }
}
