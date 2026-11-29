export type ClaseBinaria = 0 | 1;

export interface PuntoPerceptron {
  id: number;
  x: number; // [0, 10]
  y: number; // [0, 10]
  clase: ClaseBinaria;
}

export interface PesosPerceptron {
  w1: number;
  w2: number;
  sesgo: number;
}

export const PUNTOS_INICIALES_PERCEPTRON: PuntoPerceptron[] = [
  { id: 1, x: 2.0, y: 7.5, clase: 1 },
  { id: 2, x: 3.2, y: 8.2, clase: 1 },
  { id: 3, x: 4.0, y: 6.4, clase: 1 },
  { id: 4, x: 2.5, y: 5.8, clase: 1 },
  { id: 5, x: 6.8, y: 2.5, clase: 0 },
  { id: 6, x: 7.6, y: 3.8, clase: 0 },
  { id: 7, x: 8.2, y: 2.0, clase: 0 },
  { id: 8, x: 5.8, y: 3.0, clase: 0 },
];

export function predecirPerceptron(pesos: PesosPerceptron, x: number, y: number): ClaseBinaria {
  const z = pesos.w1 * x + pesos.w2 * y + pesos.sesgo;
  return z >= 0 ? 1 : 0;
}

export function entrenarEpocaPerceptron(
  pesos: PesosPerceptron,
  puntos: PuntoPerceptron[],
  tasaAprendizaje = 0.05,
): { pesos: PesosPerceptron; errores: number } {
  let { w1, w2, sesgo } = pesos;
  let errores = 0;

  for (const p of puntos) {
    const pred = predecirPerceptron({ w1, w2, sesgo }, p.x, p.y);
    const error = p.clase - pred;
    if (error !== 0) {
      errores++;
      w1 += tasaAprendizaje * error * p.x;
      w2 += tasaAprendizaje * error * p.y;
      sesgo += tasaAprendizaje * error * 4;
    }
  }

  return { pesos: { w1, w2, sesgo }, errores };
}

export function calcularExactitudPerceptron(pesos: PesosPerceptron, puntos: PuntoPerceptron[]): number {
  if (puntos.length === 0) return 0;
  let aciertos = 0;
  for (const p of puntos) {
    if (predecirPerceptron(pesos, p.x, p.y) === p.clase) aciertos++;
  }
  return Math.round((aciertos / puntos.length) * 100);
}

/**
 * Devuelve dos puntos (x1, y1) -> (x2, y2) de la recta w1*x + w2*y + sesgo = 0 en [0, 10]x[0, 10].
 */
export function calcularRectaFrontera(
  pesos: PesosPerceptron,
): { x1: number; y1: number; x2: number; y2: number } | null {
  const { w1, w2, sesgo } = pesos;
  if (Math.abs(w1) < 1e-6 && Math.abs(w2) < 1e-6) return null;

  if (Math.abs(w2) >= 1e-4) {
    const yEn0 = (-sesgo - w1 * 0) / w2;
    const yEn10 = (-sesgo - w1 * 10) / w2;
    return { x1: 0, y1: yEn0, x2: 10, y2: yEn10 };
  }

  const xConst = -sesgo / w1;
  return { x1: xConst, y1: 0, x2: xConst, y2: 10 };
}
