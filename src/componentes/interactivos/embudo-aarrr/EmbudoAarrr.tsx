import { useId, useState } from 'react';
import { calcularAarrr } from './logica';

export default function EmbudoAarrr() {
  const id = useId();
  const [visitantes, setVisitantes] = useState(2000);
  const [activacion, setActivacion] = useState(30);
  const [retencion, setRetencion] = useState(50);
  const [pago, setPago] = useState(20);
  const [gastoMarketing, setGastoMarketing] = useState(12000);
  const [arpu, setArpu] = useState(350);
  const [churn, setChurn] = useState(5);

  const res = calcularAarrr({
    visitantes,
    tasaActivacionPct: activacion,
    tasaRetencionPct: retencion,
    tasaPagoPct: pago,
    tasaRecomendacionPct: 15,
    gastoMarketing,
    arpuMensual: arpu,
    margenBrutoPct: 80,
    churnMensualPct: churn,
  });

  const etapas = [
    { nombre: 'Adquisición (visitantes)', valor: res.adquiridos },
    { nombre: 'Activación (prueban valor)', valor: res.activados },
    { nombre: 'Retención (regresan)', valor: res.retenidos },
    { nombre: 'Ingreso (pagan)', valor: res.clientesPago },
    { nombre: 'Recomendación (refieren)', valor: res.recomendados },
  ];

  const maxValor = Math.max(1, res.adquiridos);

  return (
    <section
      aria-label="Simulador de embudo AARRR y unidad económica"
      className="my-6 rounded-xl border border-borde bg-superficie p-4 sm:p-5"
    >
      <h3 className="text-lg font-semibold text-texto">Embudo AARRR y unidad económica (datos ficticios)</h3>
      <p className="mt-1 text-sm text-secundario">
        Ajusta las tasas de conversión, el gasto en adquisición y la cancelación mensual (<em>churn</em>) de un servicio ficticio en pesos mexicanos (MXN) para ver cómo cambian el CAC y el LTV.
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label htmlFor={`${id}-vis`} className="block text-xs font-medium text-texto">
            Visitantes al mes: <span className="font-mono text-acento">{visitantes}</span>
          </label>
          <input id={`${id}-vis`} type="range" min={200} max={5000} step={100} value={visitantes} onChange={(e) => setVisitantes(Number(e.target.value))} className="mt-1 min-h-toque w-full accent-acento" />
        </div>
        <div>
          <label htmlFor={`${id}-act`} className="block text-xs font-medium text-texto">
            Activación: <span className="font-mono text-acento">{activacion} %</span>
          </label>
          <input id={`${id}-act`} type="range" min={5} max={80} value={activacion} onChange={(e) => setActivacion(Number(e.target.value))} className="mt-1 min-h-toque w-full accent-acento" />
        </div>
        <div>
          <label htmlFor={`${id}-ret`} className="block text-xs font-medium text-texto">
            Retención: <span className="font-mono text-acento">{retencion} %</span>
          </label>
          <input id={`${id}-ret`} type="range" min={10} max={90} value={retencion} onChange={(e) => setRetencion(Number(e.target.value))} className="mt-1 min-h-toque w-full accent-acento" />
        </div>
        <div>
          <label htmlFor={`${id}-pag`} className="block text-xs font-medium text-texto">
            Conversión a pago: <span className="font-mono text-acento">{pago} %</span>
          </label>
          <input id={`${id}-pag`} type="range" min={5} max={60} value={pago} onChange={(e) => setPago(Number(e.target.value))} className="mt-1 min-h-toque w-full accent-acento" />
        </div>
        <div>
          <label htmlFor={`${id}-mkt`} className="block text-xs font-medium text-texto">
            Gasto mensual en marketing: <span className="font-mono text-acento">${gastoMarketing} MXN</span>
          </label>
          <input id={`${id}-mkt`} type="range" min={1000} max={40000} step={1000} value={gastoMarketing} onChange={(e) => setGastoMarketing(Number(e.target.value))} className="mt-1 min-h-toque w-full accent-acento" />
        </div>
        <div>
          <label htmlFor={`${id}-arpu`} className="block text-xs font-medium text-texto">
            ARPU mensual: <span className="font-mono text-acento">${arpu} MXN</span> · Churn:{' '}
            <span className="font-mono text-acento">{churn} %</span>
          </label>
          <div className="mt-1 flex gap-2">
            <input id={`${id}-arpu`} aria-label="ARPU mensual" type="range" min={100} max={1500} step={50} value={arpu} onChange={(e) => setArpu(Number(e.target.value))} className="min-h-toque w-1/2 accent-acento" />
            <input aria-label="Churn mensual en porcentaje" type="range" min={1} max={25} value={churn} onChange={(e) => setChurn(Number(e.target.value))} className="min-h-toque w-1/2 accent-acento" />
          </div>
        </div>
      </div>

      <div tabIndex={0} role="region" aria-label="Gráfica de barras del embudo AARRR" className="mt-4 overflow-x-auto">
        <svg viewBox="0 0 560 175" role="img" aria-label="Barras del embudo AARRR" className="h-auto w-full max-w-xl">
          {etapas.map((etapa, idx) => {
            const y = 10 + idx * 32;
            const ancho = Math.max(8, Math.round((etapa.valor / maxValor) * 300));
            return (
              <g key={etapa.nombre}>
                <text x={0} y={y + 16} className="fill-texto text-xs">
                  {etapa.nombre}
                </text>
                <rect x={200} y={y + 2} width={ancho} height={20} rx={4} className="fill-acento" />
                <text x={208 + ancho} y={y + 16} className="fill-secundario font-mono text-xs">
                  {etapa.valor}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div aria-live="polite" className="mt-4 grid gap-3 sm:grid-cols-4">
        <div className="rounded-control border border-borde bg-fondo p-3">
          <p className="text-xs text-secundario">CAC (por cliente)</p>
          <p className="mt-1 font-mono text-base font-semibold text-texto">${res.cac} MXN</p>
        </div>
        <div className="rounded-control border border-borde bg-fondo p-3">
          <p className="text-xs text-secundario">LTV (margen 80 %)</p>
          <p className="mt-1 font-mono text-base font-semibold text-texto">${res.ltv} MXN</p>
        </div>
        <div className="rounded-control border border-borde bg-fondo p-3">
          <p className="text-xs text-secundario">Relación LTV / CAC</p>
          <p className="mt-1 font-mono text-base font-semibold text-acento">{res.relacionLtvCac}x</p>
        </div>
        <div className="rounded-control border border-borde bg-fondo p-3">
          <p className="text-xs text-secundario">Recuperación CAC</p>
          <p className="mt-1 font-mono text-base font-semibold text-texto">{res.mesesRecuperacion} meses</p>
        </div>
      </div>

      <p className="mt-3 text-sm text-texto">
        Diagnóstico:{' '}
        <strong className="text-acento">
          {res.diagnostico === 'saludable'
            ? 'Unidad económica saludable (LTV/CAC ≥ 3 y recuperación ≤ 12 meses).'
            : res.diagnostico === 'ajustado'
              ? 'Margen ajustado: conviene bajar churn o mejorar activación antes de escalar pauta.'
              : 'Insostenible: cuesta casi lo mismo o más adquirir un cliente que lo que genera.'}
        </strong>
      </p>
    </section>
  );
}
