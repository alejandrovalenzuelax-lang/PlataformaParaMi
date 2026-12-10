export interface EntradasAarrr {
  visitantes: number;
  tasaActivacionPct: number;
  tasaRetencionPct: number;
  tasaPagoPct: number;
  tasaRecomendacionPct: number;
  gastoMarketing: number;
  arpuMensual: number;
  margenBrutoPct: number;
  churnMensualPct: number;
}

export interface ResultadoAarrr {
  adquiridos: number;
  activados: number;
  retenidos: number;
  clientesPago: number;
  recomendados: number;
  cac: number;
  ltv: number;
  relacionLtvCac: number;
  mesesRecuperacion: number;
  diagnostico: 'saludable' | 'ajustado' | 'insostenible';
}

export function calcularAarrr(datos: EntradasAarrr): ResultadoAarrr {
  const adquiridos = Math.max(1, Math.round(datos.visitantes));
  const activados = Math.round(adquiridos * (datos.tasaActivacionPct / 100));
  const retenidos = Math.round(activados * (datos.tasaRetencionPct / 100));
  const clientesPago = Math.max(1, Math.round(retenidos * (datos.tasaPagoPct / 100)));
  const recomendados = Math.round(clientesPago * (datos.tasaRecomendacionPct / 100));

  const cac = datos.gastoMarketing / clientesPago;
  const churnDecimal = Math.max(0.01, datos.churnMensualPct / 100);
  const margenDecimal = Math.max(0.05, datos.margenBrutoPct / 100);
  const ingresoNetoMensual = datos.arpuMensual * margenDecimal;
  const ltv = ingresoNetoMensual / churnDecimal;
  const relacionLtvCac = cac > 0 ? ltv / cac : 0;
  const mesesRecuperacion = ingresoNetoMensual > 0 ? cac / ingresoNetoMensual : 0;

  let diagnostico: 'saludable' | 'ajustado' | 'insostenible' = 'insostenible';
  if (relacionLtvCac >= 3 && mesesRecuperacion <= 12) {
    diagnostico = 'saludable';
  } else if (relacionLtvCac >= 1.5) {
    diagnostico = 'ajustado';
  }

  return {
    adquiridos,
    activados,
    retenidos,
    clientesPago,
    recomendados,
    cac: Math.round(cac),
    ltv: Math.round(ltv),
    relacionLtvCac: Number(relacionLtvCac.toFixed(2)),
    mesesRecuperacion: Number(mesesRecuperacion.toFixed(1)),
    diagnostico,
  };
}
