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

export function claveTarjeta(leccion: string, frente: string, reverso: string) {
  return JSON.stringify([leccion, frente, reverso]);
}

export function crearTarjeta(leccion: string, frente: string, reverso: string, ahora: Date): Tarjeta {
  return { id: claveTarjeta(leccion, frente, reverso), leccion, frente, reverso, estado: algoritmo.newCard({ now: ahora }) };
}

export function programarTarjeta(tarjeta: Tarjeta, calificacion: Calificacion, ahora: Date): Tarjeta {
  const { card, revlog } = algoritmo.review({ card: tarjeta.estado, grade: calificaciones[calificacion], now: ahora });
  return { ...tarjeta, estado: card, ultimoRepaso: revlog };
}
