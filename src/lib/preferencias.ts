export type Tema = 'sistema' | 'claro' | 'oscuro';
export type TamanoLetra = 'normal' | 'grande' | 'muy-grande';
export type Preferencias = { tema: Tema; reducirMovimiento: boolean; tamanoLetra: TamanoLetra };

/** Clave de localStorage. El script en línea de `Base.astro` la lee antes de pintar. */
export const clavePreferencias = 'preferencias';

const tamanos: readonly TamanoLetra[] = ['normal', 'grande', 'muy-grande'];

export function normalizarPreferencias(valor: unknown): Preferencias {
  const entrada = (valor && typeof valor === 'object' ? valor : {}) as Partial<Record<keyof Preferencias, unknown>>;
  const tema: Tema = entrada.tema === 'claro' || entrada.tema === 'oscuro' ? entrada.tema : 'sistema';
  const tamanoLetra = tamanos.find((t) => t === entrada.tamanoLetra) ?? 'normal';
  return { tema, reducirMovimiento: entrada.reducirMovimiento === true, tamanoLetra };
}

/** Refleja las preferencias en `<html>`; `tokens.css` y `usarReducirMovimiento` las leen de ahí. */
export function aplicarPreferencias(raiz: HTMLElement, { tema, reducirMovimiento, tamanoLetra }: Preferencias) {
  if (tema === 'sistema') delete raiz.dataset.tema;
  else raiz.dataset.tema = tema;
  if (reducirMovimiento) raiz.dataset.reducirMovimiento = 'true';
  else delete raiz.dataset.reducirMovimiento;
  if (tamanoLetra === 'normal') delete raiz.dataset.tamanoLetra;
  else raiz.dataset.tamanoLetra = tamanoLetra;
}
