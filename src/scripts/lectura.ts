import { guardarAvance } from '../lib/progreso';

const contenido = document.querySelector<HTMLElement>('[data-lectura]');
const indicador = document.querySelector<HTMLProgressElement>('[data-avance-lectura]');

if (contenido && indicador && contenido.dataset.lectura) {
  const leccion = contenido.dataset.lectura;
  let ultimoGuardado = 0;
  let cuadro = 0;

  function actualizar() {
    cuadro = 0;
    const { top, height } = contenido!.getBoundingClientRect();
    if (height <= 0) return;

    const recorrido = Math.max(0, window.innerHeight - top);
    const porcentaje = Math.min(100, Math.round(recorrido / height * 100));
    indicador!.value = porcentaje;

    if (porcentaje > ultimoGuardado && (porcentaje >= ultimoGuardado + 5 || porcentaje === 100)) {
      ultimoGuardado = porcentaje;
      void guardarAvance(leccion, porcentaje).catch(() => {
        // La barra de lectura sigue funcionando si IndexedDB no está disponible.
      });
    }
  }

  function programar() {
    if (cuadro === 0) cuadro = requestAnimationFrame(actualizar);
  }

  window.addEventListener('scroll', programar, { passive: true });
  window.addEventListener('pageshow', programar);
  void guardarAvance(leccion, 0).catch(() => {});
  new ResizeObserver(programar).observe(document.documentElement);
  actualizar();
}
