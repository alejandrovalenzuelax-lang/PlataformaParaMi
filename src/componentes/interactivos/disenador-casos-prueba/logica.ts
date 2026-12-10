export type IdParticion = 'invalido' | 'estandar' | 'descuento' | 'gratis';

export type ResultadoEnvio = {
  monto: number;
  valido: boolean;
  envio: number | null;
  particion: IdParticion;
  etiquetaParticion: string;
};

export const PARTICIONES: readonly { id: IdParticion; nombre: string; rango: string }[] = [
  { id: 'invalido', nombre: 'Inválida (negativos)', rango: 'monto < 0' },
  { id: 'estandar', nombre: 'Envío estándar ($99)', rango: '0 <= monto < 500' },
  { id: 'descuento', nombre: 'Envío con descuento ($49)', rango: '500 <= monto < 1000' },
  { id: 'gratis', nombre: 'Envío gratis ($0)', rango: 'monto >= 1000' },
];

export const VALORES_LIMITE: readonly number[] = [-1, 0, 499, 500, 999, 1000];

/** Función bajo prueba: calcula el costo de envío según el monto de compra. */
export function calcularEnvio(monto: number): ResultadoEnvio {
  if (!Number.isFinite(monto) || monto < 0) {
    return {
      monto,
      valido: false,
      envio: null,
      particion: 'invalido',
      etiquetaParticion: 'Inválida (negativos)',
    };
  }
  if (monto < 500) {
    return {
      monto,
      valido: true,
      envio: 99,
      particion: 'estandar',
      etiquetaParticion: 'Envío estándar ($99)',
    };
  }
  if (monto < 1000) {
    return {
      monto,
      valido: true,
      envio: 49,
      particion: 'descuento',
      etiquetaParticion: 'Envío con descuento ($49)',
    };
  }
  return {
    monto,
    valido: true,
    envio: 0,
    particion: 'gratis',
    etiquetaParticion: 'Envío gratis ($0)',
  };
}

export type ResumenCobertura = {
  particionesCubiertas: IdParticion[];
  limitesCubiertos: number[];
  porcentajeParticiones: number;
  porcentajeLimites: number;
  completo: boolean;
};

export function evaluarCoberturaCasos(montos: readonly number[]): ResumenCobertura {
  const setParticiones = new Set<IdParticion>();
  const setLimites = new Set<number>();

  for (const m of montos) {
    const res = calcularEnvio(m);
    setParticiones.add(res.particion);
    if (VALORES_LIMITE.includes(m)) setLimites.add(m);
  }

  const particionesCubiertas = PARTICIONES.map((p) => p.id).filter((id) => setParticiones.has(id));
  const limitesCubiertos = VALORES_LIMITE.filter((v) => setLimites.has(v));

  const porcentajeParticiones = Math.round((particionesCubiertas.length / PARTICIONES.length) * 100);
  const porcentajeLimites = Math.round((limitesCubiertos.length / VALORES_LIMITE.length) * 100);

  return {
    particionesCubiertas,
    limitesCubiertos,
    porcentajeParticiones,
    porcentajeLimites,
    completo: particionesCubiertas.length === PARTICIONES.length && limitesCubiertos.length === VALORES_LIMITE.length,
  };
}
