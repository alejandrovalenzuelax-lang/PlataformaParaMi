export type Tema = 'sistema' | 'claro' | 'oscuro';
export type TamanoLetra = 'normal' | 'grande' | 'muy-grande';
export type Preferencias = { tema: Tema; reducirMovimiento: boolean; tamanoLetra: TamanoLetra; diasEstudio: number[] };

/** Clave de localStorage. El script en línea de `Base.astro` la lee antes de pintar. */
export const clavePreferencias = 'preferencias';

const tamanos: readonly TamanoLetra[] = ['normal', 'grande', 'muy-grande'];

/** De lunes a viernes. 1 es lunes y 7 es domingo. */
export const diasEstudioIniciales: readonly number[] = [1, 2, 3, 4, 5];

function normalizarDias(valor: unknown) {
  const elegidos = Array.isArray(valor) ? [1, 2, 3, 4, 5, 6, 7].filter((dia) => valor.includes(dia)) : [];
  return elegidos.length ? elegidos : [...diasEstudioIniciales];
}

export function normalizarPreferencias(valor: unknown): Preferencias {
  const entrada = (valor && typeof valor === 'object' ? valor : {}) as Partial<Record<keyof Preferencias, unknown>>;
  const tema: Tema = entrada.tema === 'claro' || entrada.tema === 'oscuro' ? entrada.tema : 'sistema';
  const tamanoLetra = tamanos.find((t) => t === entrada.tamanoLetra) ?? 'normal';
  return { tema, reducirMovimiento: entrada.reducirMovimiento === true, tamanoLetra, diasEstudio: normalizarDias(entrada.diasEstudio) };
}

export function leerPreferencias(): Preferencias {
  try {
    return normalizarPreferencias(JSON.parse(localStorage.getItem(clavePreferencias) ?? '{}'));
  } catch {
    return normalizarPreferencias(null);
  }
}

/** Refleja las preferencias en `<html>`; `tokens.css` y `usarReducirMovimiento` las leen de ahí. */
export function aplicarPreferencias(raiz: HTMLElement, { tema, reducirMovimiento, tamanoLetra }: Omit<Preferencias, 'diasEstudio'>) {
  if (tema === 'sistema') delete raiz.dataset.tema;
  else raiz.dataset.tema = tema;
  if (reducirMovimiento) raiz.dataset.reducirMovimiento = 'true';
  else delete raiz.dataset.reducirMovimiento;
  if (tamanoLetra === 'normal') delete raiz.dataset.tamanoLetra;
  else raiz.dataset.tamanoLetra = tamanoLetra;
}
