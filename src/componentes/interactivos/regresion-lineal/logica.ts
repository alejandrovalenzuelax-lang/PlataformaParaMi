export interface PuntoRegresion {
  x: number;
  y: number;
}

export const DATOS_REGRESION: PuntoRegresion[] = [
  { x: 1, y: 2.4 },
  { x: 2, y: 3.1 },
  { x: 3, y: 4.5 },
  { x: 4, y: 5.0 },
  { x: 5, y: 6.2 },
  { x: 6, y: 6.8 },
  { x: 7, y: 8.1 },
  { x: 8, y: 8.9 },
];

export function predecirLineal(pendiente: number, intercepto: number, x: number): number {
  return pendiente * x + intercepto;
}

export function calcularMse(datos: PuntoRegresion[], pendiente: number, intercepto: number): number {
  if (datos.length === 0) return 0;
  let suma = 0;
  for (const p of datos) {
    const err = p.y - predecirLineal(pendiente, intercepto, p.x);
    suma += err * err;
  }
  return suma / datos.length;
}

export function ajustarMinimosCuadrados(datos: PuntoRegresion[]): { pendiente: number; intercepto: number } {
  if (datos.length === 0) return { pendiente: 0, intercepto: 0 };
  const n = datos.length;
  const mediaX = datos.reduce((acc, p) => acc + p.x, 0) / n;
  const mediaY = datos.reduce((acc, p) => acc + p.y, 0) / n;

  let num = 0;
  let den = 0;
  for (const p of datos) {
    num += (p.x - mediaX) * (p.y - mediaY);
    den += (p.x - mediaX) * (p.x - mediaX);
  }

  const pendiente = den === 0 ? 0 : num / den;
  const intercepto = mediaY - pendiente * mediaX;
  return {
    pendiente: Number(pendiente.toFixed(2)),
    intercepto: Number(intercepto.toFixed(2)),
  };
}
