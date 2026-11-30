import { leerAvance } from '../lib/progreso';

async function mostrarAvance() {
  const indicadores = document.querySelectorAll<HTMLElement>('[data-progreso]');
  try {
    const avance = await leerAvance();
    for (const indicador of indicadores) {
      indicador.textContent = `Avance: ${avance.get(indicador.dataset.progreso ?? '') ?? 0} %`;
    }
  } catch {
    // El listado se puede usar sin IndexedDB.
    for (const indicador of indicadores) indicador.textContent = 'Avance no disponible';
  }
}

window.addEventListener('pageshow', mostrarAvance);
