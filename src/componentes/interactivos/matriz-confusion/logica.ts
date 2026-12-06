export interface ConteosConfusion {
  vp: number;
  fp: number;
  fn: number;
  vn: number;
}

export interface MetricasConfusion {
  total: number;
  exactitud: number;
  precision: number;
  exhaustividad: number;
  f1: number;
}

export interface MuestraProbabilidad {
  probabilidad: number;
  realPositivo: boolean;
}

export interface EscenarioConfusion {
  id: string;
  nombre: string;
  descripcion: string;
  muestras: MuestraProbabilidad[];
}

export const ESCENARIOS_CONFUSION: EscenarioConfusion[] = [
  {
    id: 'spam',
    nombre: 'Filtro de correo no deseado',
    descripcion: 'Importa alta precisión para no mandar correos legítimos importantes a la carpeta de spam.',
    muestras: [
      { probabilidad: 0.94, realPositivo: true },
      { probabilidad: 0.88, realPositivo: true },
      { probabilidad: 0.79, realPositivo: true },
      { probabilidad: 0.72, realPositivo: false },
      { probabilidad: 0.65, realPositivo: true },
      { probabilidad: 0.58, realPositivo: false },
      { probabilidad: 0.48, realPositivo: true },
      { probabilidad: 0.41, realPositivo: false },
      { probabilidad: 0.33, realPositivo: false },
      { probabilidad: 0.22, realPositivo: false },
      { probabilidad: 0.14, realPositivo: false },
      { probabilidad: 0.08, realPositivo: false },
    ],
  },
  {
    id: 'fraude',
    nombre: 'Detección de fraude (desbalanceado)',
    descripcion: 'Solo 3 de 15 transacciones son fraude; importa alta exhaustividad para no dejar pasar fraudes.',
    muestras: [
      { probabilidad: 0.91, realPositivo: true },
      { probabilidad: 0.62, realPositivo: true },
      { probabilidad: 0.44, realPositivo: true },
      { probabilidad: 0.55, realPositivo: false },
      { probabilidad: 0.39, realPositivo: false },
      { probabilidad: 0.31, realPositivo: false },
      { probabilidad: 0.25, realPositivo: false },
      { probabilidad: 0.19, realPositivo: false },
      { probabilidad: 0.15, realPositivo: false },
      { probabilidad: 0.12, realPositivo: false },
      { probabilidad: 0.1, realPositivo: false },
      { probabilidad: 0.08, realPositivo: false },
      { probabilidad: 0.06, realPositivo: false },
      { probabilidad: 0.04, realPositivo: false },
      { probabilidad: 0.02, realPositivo: false },
    ],
  },
];

function redondearPorcentaje(valor: number): number {
  return Math.round(valor * 1000) / 10;
}

export function calcularMetricasConfusion(conteos: ConteosConfusion): MetricasConfusion {
  const vp = Math.max(0, conteos.vp);
  const fp = Math.max(0, conteos.fp);
  const fn = Math.max(0, conteos.fn);
  const vn = Math.max(0, conteos.vn);
  const total = vp + fp + fn + vn;

  const exactitud = total === 0 ? 0 : (vp + vn) / total;
  const precision = vp + fp === 0 ? 0 : vp / (vp + fp);
  const exhaustividad = vp + fn === 0 ? 0 : vp / (vp + fn);
  const f1 = precision + exhaustividad === 0 ? 0 : (2 * precision * exhaustividad) / (precision + exhaustividad);

  return {
    total,
    exactitud: redondearPorcentaje(exactitud),
    precision: redondearPorcentaje(precision),
    exhaustividad: redondearPorcentaje(exhaustividad),
    f1: redondearPorcentaje(f1),
  };
}

export function evaluarUmbral(
  muestras: readonly MuestraProbabilidad[],
  umbral: number,
): ConteosConfusion {
  let vp = 0;
  let fp = 0;
  let fn = 0;
  let vn = 0;

  for (const m of muestras) {
    const predichoPositivo = m.probabilidad >= umbral;
    if (predichoPositivo && m.realPositivo) vp += 1;
    else if (predichoPositivo && !m.realPositivo) fp += 1;
    else if (!predichoPositivo && m.realPositivo) fn += 1;
    else vn += 1;
  }

  return { vp, fp, fn, vn };
}
