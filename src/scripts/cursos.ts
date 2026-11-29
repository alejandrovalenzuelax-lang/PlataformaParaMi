import { diasHasta } from '../lib/fechas-cursos';

const formulario = document.querySelector<HTMLFormElement>('[data-filtros-cursos]');
const conteo = document.querySelector<HTMLElement>('[data-conteo]');
const cierres = document.querySelector<HTMLElement>('[data-cierres]');
const tarjetas = [...document.querySelectorAll<HTMLElement>('[data-recurso]')];

function normalizar(valor: string) {
  return valor.toLocaleLowerCase('es-MX').normalize('NFD').replace(/\p{M}/gu, '').trim();
}

if (formulario && conteo && cierres) {
  const actualizar = () => {
    const campos = new FormData(formulario);
    const buscar = normalizar(String(campos.get('buscar') ?? ''));
    const ahora = new Date();
    let visibles = 0;
    let proximos = 0;

    for (const tarjeta of tarjetas) {
      const { fecha, tema, tipo, proveedor, buscar: texto } = tarjeta.dataset;
      const dias = fecha ? diasHasta(fecha, ahora) : Infinity;
      const pronto = dias >= 0 && dias <= 14;
      const estado = tarjeta.querySelector<HTMLElement>('[data-estado-cierre]');
      if (estado) {
        estado.textContent = dias < 0 ? 'Cerró' : dias === 0 ? 'Cierra hoy' : pronto ? 'Cierra pronto' : 'Cierre';
      }

      tarjeta.hidden = !normalizar(texto ?? '').includes(buscar)
        || Boolean(campos.get('tema') && campos.get('tema') !== tema)
        || Boolean(campos.get('tipo') && campos.get('tipo') !== tipo)
        || Boolean(campos.get('proveedor') && campos.get('proveedor') !== proveedor)
        || (campos.has('pronto') && !pronto);

      if (!tarjeta.hidden) {
        visibles++;
        if (pronto) proximos++;
      }
    }

    conteo.textContent = visibles === 0 ? 'No hay recursos con estos filtros.' : visibles === 1 ? '1 recurso' : `${visibles} recursos`;
    cierres.hidden = proximos === 0;
    cierres.textContent = proximos === 1 ? '1 recurso cierra en los próximos 14 días.' : `${proximos} recursos cierran en los próximos 14 días.`;
  };

  formulario.hidden = false;
  formulario.addEventListener('submit', (evento) => evento.preventDefault());
  formulario.addEventListener('input', actualizar);
  formulario.addEventListener('reset', () => queueMicrotask(actualizar));
  window.addEventListener('pageshow', actualizar);
  actualizar();
}
