import { cambiarGuardado, convertirEnApunte, leerGuardadas } from '../lib/noticias-locales';
import type { Contraste, Noticia } from '../lib/noticias';

const raiz = document.querySelector<HTMLElement>('[data-noticias]');
const fechaLocal = new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeZone: 'America/Mexico_City' });
const enLista = new Intl.ListFormat('es-MX', { type: 'conjunction' });
// Mismo estilo para todos: la etiqueta describe el resultado del contraste, no lo califica.
const estados: Record<NonNullable<Contraste['estado']>, string> = {
  coinciden: 'Las fuentes coinciden',
  difieren: 'Las fuentes difieren',
  'se contradicen': 'Las fuentes se contradicen',
  'una sola fuente': 'Una sola fuente',
};

// Las imágenes de la página, salvo la primera, se piden al acercarse a la pantalla.
// `loading="lazy"` no basta: en conexiones lentas Chrome adelanta varias pantallas y esas
// descargas compiten con la primera imagen.
const porCargar = 'IntersectionObserver' in window
  ? new IntersectionObserver((entradas, observador) => {
    for (const { isIntersecting, target } of entradas) {
      if (!isIntersecting || !(target instanceof HTMLImageElement)) continue;
      observador.unobserve(target);
      if (target.dataset.origen) target.src = target.dataset.origen;
    }
  }, { rootMargin: '0px 0px 300px 0px' })
  : null;

if (raiz) iniciar(raiz);

function iniciar(raiz: HTMLElement) {
  const botones = [...raiz.querySelectorAll<HTMLButtonElement>('[data-categoria]')];
  const panel = raiz.querySelector<HTMLElement>('[role="tabpanel"]')!;
  const mensaje = raiz.querySelector<HTMLElement>('[data-mensaje-noticias]')!;
  const lista = raiz.querySelector<HTMLUListElement>('[data-tarjetas-noticias]')!;
  const plantilla = raiz.querySelector<HTMLTemplateElement>('[data-tarjeta-noticia]')!;
  const mas = raiz.querySelector<HTMLButtonElement>('[data-mas-noticias]')!;
  mas.addEventListener('click', () => {
    const primera = mostradas;
    mostrarTanda();
    // El foco pasa a la primera tarjeta nueva para seguir leyendo con teclado.
    lista.children[primera]?.querySelector<HTMLElement>('a, button')?.focus();
  });
  const lote: Noticia[] = JSON.parse(raiz.dataset.lote ?? '[]');
  const categorias: Record<string, string> = JSON.parse(raiz.dataset.categorias ?? '{}');
  let guardadas = new Map<string, Noticia>();
  const convertidas = new Set<string>();
  let disponible = true;
  let actual = 'todas';

  // Se dibujan por tandas: armar las 150 tarjetas de golpe retrasaba la primera pintura
  // y la imagen principal (Lighthouse móvil). El resto llega con "Mostrar más noticias".
  // Al abrir la página se pintan primero 6 y la tanda se completa cuando terminó de cargar.
  const porTanda = 12;
  const primeraPintura = 6;
  const refrescos = new WeakMap<Element, () => void>();
  let noticias: Noticia[] = [];
  let mostradas = 0;

  function mostrarTanda(cuantas = porTanda) {
    const tanda = noticias.slice(mostradas, mostradas + cuantas);
    lista.append(...tanda.map((noticia, indice) => tarjeta(noticia, mostradas === 0 && indice === 0)));
    mostradas += tanda.length;
    const faltan = noticias.length - mostradas;
    mas.hidden = faltan <= 0;
    mas.textContent = `Mostrar más noticias (${faltan} restantes)`;
  }

  function dibujar(cuantas = porTanda) {
    noticias = actual === 'guardadas' ? [...guardadas.values()].sort((a, b) => b.fecha.localeCompare(a.fecha))
      : actual === 'todas' ? lote : lote.filter(({ categoria }) => categoria === actual);
    porCargar?.disconnect();
    lista.replaceChildren();
    mostradas = 0;
    mostrarTanda(cuantas);
    if (actual === 'guardadas' && !disponible) mensaje.textContent = 'No se pudieron abrir las noticias guardadas.';
    else if (actual !== 'guardadas' && raiz.dataset.errorCarga === 'si') mensaje.textContent = 'No se pudo cargar el lote de noticias.';
    else if (noticias.length > 0) mensaje.textContent = '';
    else mensaje.textContent = actual === 'guardadas' ? 'Aún no hay noticias guardadas.'
      : actual === 'todas' ? 'Aún no hay noticias.' : 'Aún no hay noticias en esta categoría.';
  }

  function tarjeta(noticia: Noticia, prioritaria = false) {
    const elemento = plantilla.content.firstElementChild!.cloneNode(true) as HTMLElement;
    const estado = elemento.querySelector<HTMLElement>('[data-estado-noticia]')!;
    const leer = elemento.querySelector<HTMLAnchorElement>('[data-fuente-noticia]')!;
    const guardar = elemento.querySelector<HTMLButtonElement>('[data-guardar-noticia]')!;
    const apuntar = elemento.querySelector<HTMLButtonElement>('[data-apuntar-noticia]')!;

    elemento.querySelector('[data-titulo-noticia]')!.textContent = noticia.titulo;
    elemento.querySelector('[data-resumen-noticia]')!.textContent = noticia.resumen;
    elemento.querySelector('[data-meta-noticia]')!.textContent = [
      actual === 'todas' || actual === 'guardadas' ? categorias[noticia.categoria] : undefined,
      noticia.fuente,
      fechaLocal.format(new Date(noticia.fecha)),
    ].filter(Boolean).join(' · ');
    prepararEnlace(leer, noticia.url);
    mostrarImagen(elemento, noticia.imagen, prioritaria);

    if (noticia.contraste) {
      mostrarContraste(elemento, noticia, noticia.contraste);
    } else if (noticia.tambien_en.length) {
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
    refrescos.set(elemento, actualizarBotones);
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
    // Fuera de "Guardadas" basta con actualizar los botones: volver a dibujar duplicaría el trabajo.
    if (actual === 'guardadas') dibujar(Math.max(mostradas, porTanda));
    else for (const elemento of lista.children) refrescos.get(elemento)?.();
  }

  function completarTanda() {
    if (mostradas < porTanda) mostrarTanda(porTanda - mostradas);
  }

  dibujar(primeraPintura);
  if (document.readyState === 'complete') completarTanda();
  else window.addEventListener('load', completarTanda, { once: true });
  void cargarGuardadas();
  window.addEventListener('pageshow', ({ persisted }) => { if (persisted) void cargarGuardadas(); });
}

function seccion(elemento: HTMLElement, nombre: string, llenar: (lista: HTMLElement) => void, mostrar: boolean) {
  const bloque = elemento.querySelector<HTMLElement>(`[data-seccion-noticia="${nombre}"]`)!;
  if (!mostrar) return bloque.remove();
  llenar(bloque.querySelector<HTMLElement>('[data-lista-noticia]')!);
  bloque.hidden = false;
}

function nodo<K extends keyof HTMLElementTagNameMap>(etiqueta: K, texto: string, clase = '') {
  const creado = document.createElement(etiqueta);
  creado.textContent = texto;
  if (clase) creado.className = clase;
  return creado;
}

/** Secciones del contraste de G-44. Cada afirmación lleva el nombre de quien la dice. */
function mostrarContraste(elemento: HTMLElement, noticia: Noticia, contraste: Contraste) {
  const etiqueta = elemento.querySelector<HTMLElement>('[data-estado-contraste]')!;
  const fuentes = contraste.como_lo_cuenta.length;
  etiqueta.textContent = contraste.estado ? estados[contraste.estado] : `${fuentes} fuentes, sin contraste`;
  etiqueta.hidden = false;

  // Con una sola fuente, su título y su enlace suelen ser los mismos de la tarjeta: no se repiten.
  const repetida = fuentes === 1 && contraste.como_lo_cuenta[0].titulo === noticia.titulo
    && contraste.como_lo_cuenta[0].url === noticia.url;
  const comparar = elemento.querySelector<HTMLDetailsElement>('[data-comparar-noticia]')!;
  if (repetida || fuentes === 0) return comparar.remove();
  comparar.hidden = false;
  comparar.querySelector('[data-resumen-comparar]')!.textContent = fuentes === 1 ? 'Cómo lo cuenta la fuente' : `Comparar ${fuentes} fuentes`;

  seccion(elemento, 'se-sabe', (lista) => {
    for (const { texto, fuentes: quienes } of contraste.se_sabe) {
      const punto = nodo('li', `${texto} `);
      punto.append(nodo('span', `Según ${enLista.format(quienes)}.`, 'text-secundario'));
      lista.append(punto);
    }
  }, contraste.se_sabe.length > 0);

  seccion(elemento, 'difieren', (lista) => {
    for (const { tema, versiones } of contraste.difieren) {
      const bloque = nodo('div', '');
      bloque.append(nodo('h4', tema, 'font-medium text-secundario'));
      // Columnas iguales: cada versión ocupa el mismo espacio.
      const pares = nodo('dl', '', 'mt-1 grid gap-2 @min-[26rem]:grid-cols-2');
      for (const { fuente, dice } of versiones) {
        const version = nodo('div', '', 'rounded-md border border-borde p-2');
        version.append(nodo('dt', fuente, 'text-sm font-semibold'), nodo('dd', dice));
        pares.append(version);
      }
      bloque.append(pares);
      lista.append(bloque);
    }
  }, contraste.difieren.length > 0);

  seccion(elemento, 'sin-confirmar', (lista) => {
    for (const { texto, fuente } of contraste.sin_confirmar) {
      const punto = nodo('li', `${texto} `);
      punto.append(nodo('span', `Solo lo publica ${fuente}.`, 'text-secundario'));
      lista.append(punto);
    }
  }, contraste.sin_confirmar.length > 0);

  seccion(elemento, 'como-lo-cuenta', (lista) => {
    for (const { fuente, url, titulo } of contraste.como_lo_cuenta) {
      const punto = nodo('li', '');
      const enlace = nodo('a', titulo, 'text-acento underline underline-offset-4');
      enlace.target = '_blank';
      enlace.rel = 'noopener noreferrer';
      prepararEnlace(enlace, url);
      punto.append(nodo('span', `${fuente}: `, 'font-semibold'), enlace);
      lista.append(punto);
    }
  }, contraste.como_lo_cuenta.length > 0);

  seccion(elemento, 'para-pensar', (lista) => {
    for (const pregunta of contraste.para_pensar) lista.append(nodo('li', pregunta));
  }, contraste.para_pensar.length > 0);
}

/** La imagen se pide a su origen (no se copia al sitio). Si no carga, la tarjeta queda sin ella. */
function mostrarImagen(elemento: HTMLElement, imagen: Noticia['imagen'], prioritaria: boolean) {
  const figura = elemento.querySelector<HTMLElement>('[data-figura-noticia]')!;
  const quitar = () => {
    figura.remove();
    elemento.classList.add('nota-sin-foto');
  };
  if (!imagen) return quitar();
  try {
    const origen = new URL(imagen.url);
    if (origen.protocol !== 'https:' || origen.username || origen.password) return quitar();
    const foto = figura.querySelector<HTMLImageElement>('[data-imagen-noticia]')!;
    foto.addEventListener('error', quitar, { once: true });
    foto.alt = imagen.alt;
    // La de la primera tarjeta queda en la primera pantalla: se pide ya y con prioridad.
    if (prioritaria) {
      foto.loading = 'eager';
      foto.fetchPriority = 'high';
    }
    if (prioritaria || !porCargar) {
      foto.src = origen.href;
    } else {
      foto.dataset.origen = origen.href;
      porCargar.observe(foto);
    }
    figura.querySelector('[data-credito-noticia]')!.textContent = imagen.credito;
    figura.hidden = false;
  } catch {
    quitar();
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
