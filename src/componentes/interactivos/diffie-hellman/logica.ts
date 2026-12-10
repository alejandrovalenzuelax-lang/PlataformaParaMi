export interface GrupoDh {
  id: string;
  etiqueta: string;
  p: number;
  g: number;
}

export interface ResultadoDh {
  p: number;
  g: number;
  secretoAna: number;
  secretoBeto: number;
  publicaAna: number;
  publicaBeto: number;
  compartidaAna: number;
  compartidaBeto: number;
  coinciden: boolean;
}

export const GRUPOS_DH: GrupoDh[] = [
  { id: 'p23', etiqueta: 'p = 23, g = 5 (clásico de libro)', p: 23, g: 5 },
  { id: 'p47', etiqueta: 'p = 47, g = 5 (primo mediano)', p: 47, g: 5 },
  { id: 'p97', etiqueta: 'p = 97, g = 5 (primo mayor)', p: 97, g: 5 },
  { id: 'p257', etiqueta: 'p = 257, g = 3 (primo de Fermat)', p: 257, g: 3 },
];

export function potenciaModular(base: number, exponente: number, modulo: number): number {
  if (modulo <= 1) return 0;
  let resultado = 1n;
  let b = BigInt(((base % modulo) + modulo) % modulo);
  let e = BigInt(Math.max(0, Math.trunc(exponente)));
  const m = BigInt(modulo);

  while (e > 0n) {
    if (e % 2n === 1n) {
      resultado = (resultado * b) % m;
    }
    b = (b * b) % m;
    e /= 2n;
  }
  return Number(resultado);
}

export function calcularIntercambioDh(
  p: number,
  g: number,
  secretoAna: number,
  secretoBeto: number,
): ResultadoDh {
  const a = Math.max(1, Math.min(p - 2, Math.trunc(secretoAna)));
  const b = Math.max(1, Math.min(p - 2, Math.trunc(secretoBeto)));
  const publicaAna = potenciaModular(g, a, p);
  const publicaBeto = potenciaModular(g, b, p);
  const compartidaAna = potenciaModular(publicaBeto, a, p);
  const compartidaBeto = potenciaModular(publicaAna, b, p);

  return {
    p,
    g,
    secretoAna: a,
    secretoBeto: b,
    publicaAna,
    publicaBeto,
    compartidaAna,
    compartidaBeto,
    coinciden: compartidaAna === compartidaBeto,
  };
}
