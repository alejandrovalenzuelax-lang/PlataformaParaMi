export type Tema = 'sistema' | 'claro' | 'oscuro';
export type Preferencias = { tema: Tema; reducirMovimiento: boolean };

/** Clave de localStorage. El script en línea de `Base.astro` la lee antes de pintar. */
export const clavePreferencias = 'preferencias';

export function normalizarPreferencias(valor: unknown): Preferencias {
  const entrada = (valor && typeof valor === 'object' ? valor : {}) as Partial<Record<keyof Preferencias, unknown>>;
  const tema: Tema = entrada.tema === 'claro' || entrada.tema === 'oscuro' ? entrada.tema : 'sistema';
  return { tema, reducirMovimiento: entrada.reducirMovimiento === true };
}

/** Refleja las preferencias en `<html>`; `tokens.css` y `usarReducirMovimiento` las leen de ahí. */
export function aplicarPreferencias(raiz: HTMLElement, { tema, reducirMovimiento }: Preferencias) {
  if (tema === 'sistema') delete raiz.dataset.tema;
  else raiz.dataset.tema = tema;
  if (reducirMovimiento) raiz.dataset.reducirMovimiento = 'true';
  else delete raiz.dataset.reducirMovimiento;
}
