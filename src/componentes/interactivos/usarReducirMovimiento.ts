import { useEffect, useState } from 'react';

function leerPreferenciaReducida(): boolean {
  if (typeof window === 'undefined') return false;
  const media = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const manual = document.documentElement.dataset.reducirMovimiento === 'true';
  return media || manual;
}

/**
 * Observa la preferencia del sistema (`prefers-reduced-motion`) y el ajuste
 * manual del sitio (`html[data-reducir-movimiento="true"]`).
 */
export function usarReducirMovimiento(): boolean {
  const [reducido, setReducido] = useState(false);

  useEffect(() => {
    setReducido(leerPreferenciaReducida());

    const consulta = window.matchMedia('(prefers-reduced-motion: reduce)');
    const actualizar = () => setReducido(leerPreferenciaReducida());

    consulta.addEventListener('change', actualizar);
    const observador = new MutationObserver(actualizar);
    observador.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-reducir-movimiento'],
    });

    return () => {
      consulta.removeEventListener('change', actualizar);
      observador.disconnect();
    };
  }, []);

  return reducido;
}
