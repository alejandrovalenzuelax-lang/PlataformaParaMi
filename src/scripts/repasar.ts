import { calificarTarjeta, tarjetasPendientes } from '../lib/progreso';
import { calificaciones } from '../lib/repaso';
import type { Calificacion, Tarjeta } from '../lib/repaso';

const panel = document.querySelector<HTMLElement>('[data-repaso]');
if (panel) iniciar(panel);

function iniciar(panel: HTMLElement) {
  const total = panel.querySelector<HTMLElement>('[data-total-repaso]')!;
  const bloque = panel.querySelector<HTMLElement>('[data-tarjeta-repaso]')!;
  const frente = panel.querySelector<HTMLElement>('[data-frente-repaso]')!;
  const reverso = panel.querySelector<HTMLElement>('[data-reverso-repaso]')!;
  const mostrar = panel.querySelector<HTMLButtonElement>('[data-voltear-repaso]')!;
  const respuestas = panel.querySelector<HTMLElement>('[data-respuestas-repaso]')!;
  const botones = [...respuestas.querySelectorAll('button')];
  const error = panel.querySelector<HTMLElement>('[data-error-repaso]')!;
  let actual: Tarjeta | undefined;
  let guardando = false;

  async function cargar(enfocar = false) {
    try {
      const tarjetas = await tarjetasPendientes();
      actual = tarjetas[0];
      bloque.hidden = !actual;
      total.textContent = tarjetas.length === 0 ? 'No tienes tarjetas listas para repasar.'
        : tarjetas.length === 1 ? '1 tarjeta lista para repasar.' : `${tarjetas.length} tarjetas listas para repasar.`;
      if (!actual) return;
      frente.textContent = actual.frente;
      reverso.textContent = actual.reverso;
      reverso.hidden = true;
      respuestas.hidden = true;
      mostrar.hidden = false;
      error.textContent = '';
      if (enfocar) frente.focus();
    } catch {
      total.textContent = 'No se pudieron leer las tarjetas de este navegador.';
    }
  }

  mostrar.addEventListener('click', () => {
    reverso.hidden = false;
    respuestas.hidden = false;
    mostrar.hidden = true;
    botones[0]?.focus();
  });

  respuestas.addEventListener('click', async (evento) => {
    if (guardando || !actual || !(evento.target instanceof HTMLButtonElement)) return;
    const nota = evento.target.dataset.calificacion;
    if (!nota || !Object.hasOwn(calificaciones, nota)) return;
    guardando = true;
    for (const boton of botones) boton.disabled = true;
    try {
      await calificarTarjeta(actual, nota as Calificacion);
      await cargar(true);
    } catch {
      error.textContent = 'No se pudo guardar la calificación. Intenta nuevamente.';
    } finally {
      guardando = false;
      for (const boton of botones) boton.disabled = false;
    }
  });

  void cargar();
  window.addEventListener('pageshow', (evento) => { if (evento.persisted) void cargar(); });
}
