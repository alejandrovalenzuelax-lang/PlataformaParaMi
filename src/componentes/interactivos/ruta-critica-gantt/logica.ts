export type TareaProyecto = {
  id: string;
  nombre: string;
  duracion: number;
  dependeDe: string[];
};

export type TareaCalculada = TareaProyecto & {
  inicioTemprano: number;
  finTemprano: number;
  inicioTardio: number;
  finTardio: number;
  holgura: number;
  critica: boolean;
};

export type ResultadoCpm = {
  tareas: TareaCalculada[];
  duracionTotal: number;
  rutaCritica: string[];
};

export const TAREAS_INICIALES: readonly TareaProyecto[] = [
  { id: 'T1', nombre: 'Requisitos y alcance', duracion: 3, dependeDe: [] },
  { id: 'T2', nombre: 'Bocetos y prototipo UI', duracion: 4, dependeDe: ['T1'] },
  { id: 'T3', nombre: 'Modelo de datos y API', duracion: 6, dependeDe: ['T1'] },
  { id: 'T4', nombre: 'Interfaz web', duracion: 5, dependeDe: ['T2', 'T3'] },
  { id: 'T5', nombre: 'Documentación y manual', duracion: 2, dependeDe: ['T2'] },
  { id: 'T6', nombre: 'Pruebas y despliegue', duracion: 3, dependeDe: ['T4', 'T5'] },
];

/** Calcula PERT: (O + 4M + P) / 6 redondeado a 1 decimal. */
export function estimarPert(optimista: number, probable: number, pesimista: number): number {
  return Math.round(((optimista + 4 * probable + pesimista) / 6) * 10) / 10;
}

/** Calcula inicio/fin temprano, inicio/fin tardío, holgura y ruta crítica sobre un DAG ordenado. */
export function calcularRutaCritica(tareas: readonly TareaProyecto[]): ResultadoCpm {
  const porId = new Map<string, TareaCalculada>();

  // Pasada hacia adelante (ES / EF).
  for (const t of tareas) {
    const dur = Math.max(1, Math.min(30, Math.round(t.duracion)));
    const inicioTemprano = t.dependeDe.reduce(
      (max, dep) => Math.max(max, porId.get(dep)?.finTemprano ?? 0),
      0,
    );
    const finTemprano = inicioTemprano + dur;
    porId.set(t.id, {
      ...t,
      duracion: dur,
      inicioTemprano,
      finTemprano,
      inicioTardio: 0,
      finTardio: 0,
      holgura: 0,
      critica: false,
    });
  }

  const duracionTotal = [...porId.values()].reduce((max, t) => Math.max(max, t.finTemprano), 0);

  // Pasada hacia atrás (LF / LS).
  const sucesoras = new Map<string, string[]>();
  for (const t of tareas) {
    for (const dep of t.dependeDe) {
      const lista = sucesoras.get(dep) ?? [];
      lista.push(t.id);
      sucesoras.set(dep, lista);
    }
  }

  for (let i = tareas.length - 1; i >= 0; i--) {
    const actual = porId.get(tareas[i].id)!;
    const hijas = sucesoras.get(actual.id) ?? [];
    actual.finTardio = hijas.length > 0
      ? Math.min(...hijas.map((h) => porId.get(h)!.inicioTardio))
      : duracionTotal;
    actual.inicioTardio = actual.finTardio - actual.duracion;
    actual.holgura = actual.inicioTardio - actual.inicioTemprano;
    actual.critica = actual.holgura === 0;
  }

  const calculadas = tareas.map((t) => porId.get(t.id)!);
  const rutaCritica = calculadas.filter((t) => t.critica).map((t) => t.id);

  return { tareas: calculadas, duracionTotal, rutaCritica };
}
