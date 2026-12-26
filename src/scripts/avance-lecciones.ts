import { leerAvance } from '../lib/progreso';

function textoEstado(porcentaje: number): { texto: string; estado: 'sin-empezar' | 'en-curso' | 'leida' } {
  if (porcentaje >= 100) return { texto: 'Leída · Lectura: 100 %', estado: 'leida' };
  if (porcentaje > 0) return { texto: `En curso · Lectura: ${porcentaje} %`, estado: 'en-curso' };
  return { texto: 'Sin empezar · Lectura: 0 %', estado: 'sin-empezar' };
}

async function mostrarAvance() {
  const indicadores = document.querySelectorAll<HTMLElement>('[data-progreso]');
  const barraMateria = document.querySelector<HTMLProgressElement>('[data-lectura-materia-barra]');
  const textoMateria = document.querySelector<HTMLElement>('[data-lectura-materia-texto]');
  const ctaPrincipal = document.querySelector<HTMLAnchorElement>('[data-cta-materia]');

  try {
    const avance = await leerAvance();
    let suma = 0;
    let total = 0;
    let primeraSinTerminar: { url: string; titulo: string; enCurso: boolean } | null = null;

    for (const indicador of indicadores) {
      const clave = indicador.dataset.progreso ?? '';
      const pct = avance.get(clave) ?? 0;
      const { texto, estado } = textoEstado(pct);
      indicador.textContent = texto;
      indicador.dataset.estadoLectura = estado;
      indicador.classList.remove('insignia-exito', 'insignia-acento');
      if (estado === 'leida') indicador.classList.add('insignia-exito');
      else if (estado === 'en-curso') indicador.classList.add('insignia-acento');

      if (barraMateria || ctaPrincipal) {
        suma += pct;
        total++;
        const enlace = indicador.closest('a');
        const titulo = indicador.dataset.tituloLeccion ?? enlace?.dataset.tituloLeccion ?? '';
        if (enlace && !primeraSinTerminar && pct < 100) {
          primeraSinTerminar = { url: enlace.getAttribute('href') ?? '#', titulo, enCurso: pct > 0 };
        }
      }
    }

    if (barraMateria && textoMateria && total > 0) {
      const promedio = Math.round(suma / total);
      barraMateria.value = promedio;
      textoMateria.textContent = `Lectura: ${promedio} %`;
    }

    if (ctaPrincipal && primeraSinTerminar) {
      const hayAvance = suma > 0;
      ctaPrincipal.href = primeraSinTerminar.url;
      ctaPrincipal.textContent = hayAvance
        ? `Continuar: ${primeraSinTerminar.titulo}`
        : 'Empezar';
    }
  } catch {
    for (const indicador of indicadores) indicador.textContent = 'Lectura no disponible';
  }
}

window.addEventListener('pageshow', mostrarAvance);
