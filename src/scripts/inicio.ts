import { diasHasta } from '../lib/fechas-cursos';
import { avancePorGrupo, calcularRacha, diaLocal, siguienteLeccion } from '../lib/inicio';
import type { LeccionCatalogo } from '../lib/inicio';
import { leerAvance, leerDiasEstudio, leerRegistrosProgreso, tarjetasPendientes } from '../lib/progreso';

const raiz = document.querySelector<HTMLElement>('[data-inicio]');
if (raiz) {
  const catalogo = JSON.parse(raiz.dataset.catalogo ?? '[]') as LeccionCatalogo[];
  mostrarCierres(raiz);
  window.addEventListener('pageshow', () => void mostrarEstudio(raiz, catalogo));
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
  elemento.className = 'font-medium text-acento underline underline-offset-4';
  return elemento;
}

async function mostrarEstudio(raiz: HTMLElement, catalogo: LeccionCatalogo[]) {
  const siguiente = raiz.querySelector<HTMLElement>('[data-siguiente]')!;
  const tarjetas = raiz.querySelector<HTMLAnchorElement>('[data-tarjetas-hoy]')!;
  const racha = raiz.querySelector<HTMLElement>('[data-racha]')!;
  const grupos = raiz.querySelector<HTMLUListElement>('[data-avance-grupos]');

  try {
    const [registros, avance, dias, pendientes] = await Promise.all([
      leerRegistrosProgreso(), leerAvance(), leerDiasEstudio(), tarjetasPendientes(),
    ]);

    const propuesta = siguienteLeccion(catalogo, registros);
    if (propuesta) {
      siguiente.replaceChildren(propuesta.continuar ? 'Continúa: ' : 'Empieza: ', enlace(propuesta.leccion.titulo, propuesta.leccion.url));
    } else {
      siguiente.textContent = catalogo.length ? 'Terminaste todas las lecciones. Toca repasar.' : 'Aún no hay lecciones.';
    }

    tarjetas.textContent = pendientes.length === 0 ? 'No tienes tarjetas por repasar hoy'
      : pendientes.length === 1 ? 'Repasar 1 tarjeta de hoy' : `Repasar ${pendientes.length} tarjetas de hoy`;

    const dias_seguidos = calcularRacha(dias, diaLocal(new Date()));
    racha.textContent = dias_seguidos === 0 ? 'Sin racha todavía: estudia hoy para empezar una.'
      : dias_seguidos === 1 ? 'Racha: 1 día' : `Racha: ${dias_seguidos} días seguidos`;

    grupos?.replaceChildren(...avancePorGrupo(catalogo, avance).map(({ grupo, lecciones, porcentaje }) => {
      const elemento = document.createElement('li');
      const etiqueta = document.createElement('label');
      etiqueta.className = 'flex justify-between text-sm';
      etiqueta.append(grupo, ` · ${porcentaje} % (${lecciones} ${lecciones === 1 ? 'lección' : 'lecciones'})`);
      const barra = document.createElement('progress');
      barra.max = 100;
      barra.value = porcentaje;
      barra.className = 'block w-full accent-acento';
      barra.setAttribute('aria-label', `Avance de ${grupo}`);
      elemento.append(etiqueta, barra);
      return elemento;
    }));
  } catch {
    siguiente.textContent = 'Tu avance no está disponible en este navegador.';
    racha.textContent = '';
  }
}
