import { DefaultScheduler, Rating } from 'ts-fsrs';

const algoritmo = await DefaultScheduler({ enableFuzz: false });
export const calificaciones = {
  'Otra vez': Rating.Again,
  Difícil: Rating.Hard,
  Bien: Rating.Good,
  Fácil: Rating.Easy,
} as const;

export type Calificacion = keyof typeof calificaciones;
export type Tarjeta = {
  id: string;
  leccion: string;
  frente: string;
  reverso: string;
  estado: ReturnType<typeof algoritmo.newCard>;
  ultimoRepaso?: ReturnType<typeof algoritmo.review>['revlog'];
};

export type ContenidoTarjeta = { id?: string; frente: string; reverso: string };

export function claveTarjeta(leccion: string, { id, frente, reverso }: ContenidoTarjeta) {
  return JSON.stringify(id ? [leccion, id] : [leccion, frente, reverso]);
}

export function prepararTarjeta(leccion: string, contenido: ContenidoTarjeta, ahora: Date, anterior?: Tarjeta): Tarjeta {
  const id = claveTarjeta(leccion, contenido);
  const { frente, reverso } = contenido;
  if (anterior?.id === id && anterior.frente === frente && anterior.reverso === reverso) return anterior;

  return anterior
    ? { ...anterior, id, frente, reverso }
    : { id, leccion, frente, reverso, estado: algoritmo.newCard({ now: ahora }) };
}

export function programarTarjeta(tarjeta: Tarjeta, calificacion: Calificacion, ahora: Date): Tarjeta {
  const { card, revlog } = algoritmo.review({ card: tarjeta.estado, grade: calificaciones[calificacion], now: ahora });
  return { ...tarjeta, estado: card, ultimoRepaso: revlog };
}
