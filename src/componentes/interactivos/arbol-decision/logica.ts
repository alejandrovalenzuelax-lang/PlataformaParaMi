export type ClaseArbol = 'A' | 'B';

export interface PuntoArbol {
  x: number; // [0, 10]
  y: number; // [0, 10]
  clase: ClaseArbol;
}

export interface Caja2D {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
}

export interface NodoArbol {
  id: string;
  caja: Caja2D;
  profundidad: number;
  gini: number;
  conteoA: number;
  conteoB: number;
  prediccion: ClaseArbol;
  eje?: 'x' | 'y';
  umbral?: number;
  izquierda?: NodoArbol;
  derecha?: NodoArbol;
}

export const DATOS_ARBOL: PuntoArbol[] = [
  { x: 1.5, y: 2.0, clase: 'A' },
  { x: 2.4, y: 3.1, clase: 'A' },
  { x: 3.1, y: 1.8, clase: 'A' },
  { x: 2.0, y: 7.5, clase: 'B' },
  { x: 3.0, y: 8.4, clase: 'B' },
  { x: 1.8, y: 6.2, clase: 'B' },
  { x: 3.6, y: 7.0, clase: 'B' },
  { x: 6.5, y: 7.8, clase: 'A' },
  { x: 7.8, y: 8.2, clase: 'A' },
  { x: 8.4, y: 6.5, clase: 'A' },
  { x: 6.8, y: 2.4, clase: 'A' },
  { x: 8.1, y: 3.2, clase: 'A' },
];

export function calcularGini(puntos: PuntoArbol[]): number {
  if (puntos.length === 0) return 0;
  let a = 0;
  for (const p of puntos) if (p.clase === 'A') a++;
  const pA = a / puntos.length;
  const pB = 1 - pA;
  return 1 - pA * pA - pB * pB;
}

export function encontrarMejorDivision(
  puntos: PuntoArbol[],
): { eje: 'x' | 'y'; umbral: number; ganancia: number } | null {
  if (puntos.length < 2) return null;
  const giniPadre = calcularGini(puntos);
  if (giniPadre === 0) return null;

  let mejor: { eje: 'x' | 'y'; umbral: number; ganancia: number } | null = null;

  for (const eje of ['x', 'y'] as const) {
    const ordenados = [...puntos].sort((p1, p2) => p1[eje] - p2[eje]);
    for (let i = 0; i < ordenados.length - 1; i++) {
      const v1 = ordenados[i][eje];
      const v2 = ordenados[i + 1][eje];
      if (Math.abs(v2 - v1) < 1e-6) continue;
      const umbral = (v1 + v2) / 2;
      const izq = ordenados.slice(0, i + 1);
      const der = ordenados.slice(i + 1);
      const giniHijos =
        (izq.length / puntos.length) * calcularGini(izq) +
        (der.length / puntos.length) * calcularGini(der);
      const ganancia = giniPadre - giniHijos;
      if (ganancia > 1e-6 && (!mejor || ganancia > mejor.ganancia)) {
        mejor = { eje, umbral, ganancia };
      }
    }
  }

  return mejor;
}

export function entrenarArbol(
  puntos: PuntoArbol[],
  profundidadMax: number,
  caja: Caja2D = { xMin: 0, xMax: 10, yMin: 0, yMax: 10 },
  profundidad = 0,
  id = 'raiz',
): NodoArbol {
  let conteoA = 0;
  for (const p of puntos) if (p.clase === 'A') conteoA++;
  const conteoB = puntos.length - conteoA;
  const prediccion: ClaseArbol = conteoA >= conteoB ? 'A' : 'B';
  const gini = calcularGini(puntos);

  if (profundidad >= profundidadMax || gini === 0 || puntos.length < 2) {
    return { id, caja, profundidad, gini, conteoA, conteoB, prediccion };
  }

  const division = encontrarMejorDivision(puntos);
  if (!division) {
    return { id, caja, profundidad, gini, conteoA, conteoB, prediccion };
  }

  const izqPuntos = puntos.filter((p) => p[division.eje] <= division.umbral);
  const derPuntos = puntos.filter((p) => p[division.eje] > division.umbral);

  const cajaIzq: Caja2D =
    division.eje === 'x'
      ? { ...caja, xMax: division.umbral }
      : { ...caja, yMax: division.umbral };
  const cajaDer: Caja2D =
    division.eje === 'x'
      ? { ...caja, xMin: division.umbral }
      : { ...caja, yMin: division.umbral };

  return {
    id,
    caja,
    profundidad,
    gini,
    conteoA,
    conteoB,
    prediccion,
    eje: division.eje,
    umbral: division.umbral,
    izquierda: entrenarArbol(izqPuntos, profundidadMax, cajaIzq, profundidad + 1, `${id}-I`),
    derecha: entrenarArbol(derPuntos, profundidadMax, cajaDer, profundidad + 1, `${id}-D`),
  };
}

export function obtenerHojas(nodo: NodoArbol): NodoArbol[] {
  if (!nodo.izquierda || !nodo.derecha) return [nodo];
  return [...obtenerHojas(nodo.izquierda), ...obtenerHojas(nodo.derecha)];
}

export function predecirArbol(nodo: NodoArbol, x: number, y: number): ClaseArbol {
  if (!nodo.eje || nodo.umbral === undefined || !nodo.izquierda || !nodo.derecha) {
    return nodo.prediccion;
  }
  const valor = nodo.eje === 'x' ? x : y;
  return valor <= nodo.umbral
    ? predecirArbol(nodo.izquierda, x, y)
    : predecirArbol(nodo.derecha, x, y);
}
