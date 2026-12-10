export interface ParametrosNube {
  peticionesDinamicasMes: number;
  duracionMs: number;
  memoriaGb: number;
  buildsMes: number;
  minutosCiMes: number;
  repoPrivado: boolean;
}

export interface ResultadoProveedorNube {
  id: 'cloudflare-pages-workers' | 'aws-lambda' | 'google-cloud-run' | 'github-actions';
  nombre: string;
  categoria: string;
  porcentajeGratisUsado: number;
  dentroDeGratis: boolean;
  costoEstimadoUsd: number | null;
  resumenLimite: string;
  detalleCalculo: string;
  urlOficial: string;
  fechaVerificacion: string;
}

export interface EscenarioNube {
  id: string;
  nombre: string;
  descripcion: string;
  parametros: ParametrosNube;
}

export const FECHA_VERIFICACION_PRECIOS = '2026-12-09';

export const ESCENARIOS_NUBE: EscenarioNube[] = [
  {
    id: 'plataforma-personal',
    nombre: 'Plataforma estática personal (ejemplo tipo PlataformaParaMi)',
    descripcion: 'Sitio estático en Cloudflare Pages + CI y recolector en GitHub Actions.',
    parametros: {
      peticionesDinamicasMes: 15_000,
      duracionMs: 80,
      memoriaGb: 0.256,
      buildsMes: 120,
      minutosCiMes: 450,
      repoPrivado: true,
    },
  },
  {
    id: 'api-estudiantil',
    nombre: 'API estudiantil de ejemplo',
    descripcion: 'Servicio ligero con 300 mil peticiones dinámicas al mes y 256 MB de RAM.',
    parametros: {
      peticionesDinamicasMes: 300_000,
      duracionMs: 150,
      memoriaGb: 0.256,
      buildsMes: 60,
      minutosCiMes: 200,
      repoPrivado: false,
    },
  },
  {
    id: 'pico-trafico',
    nombre: 'Proyecto con pico de tráfico (4 M peticiones/mes)',
    descripcion: 'Supera varios niveles gratuitos para comparar cuándo aparece el primer cobro.',
    parametros: {
      peticionesDinamicasMes: 4_000_000,
      duracionMs: 250,
      memoriaGb: 0.512,
      buildsMes: 600,
      minutosCiMes: 2600,
      repoPrivado: true,
    },
  },
];

function noNegativo(n: number): number {
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function evaluarCostosNube(raw: ParametrosNube): ResultadoProveedorNube[] {
  const peticiones = noNegativo(raw.peticionesDinamicasMes);
  const duracionSeg = noNegativo(raw.duracionMs) / 1000;
  const memoriaGb = noNegativo(raw.memoriaGb);
  const builds = noNegativo(raw.buildsMes);
  const minutosCi = noNegativo(raw.minutosCiMes);

  // 1. Cloudflare Pages + Workers Free (100,000 req/día ≈ 3,000,000/mes; 500 builds/mes)
  const limiteWorkersMes = 3_000_000;
  const limiteBuildsMes = 500;
  const pctCloudflare = Math.round(
    Math.max(peticiones / limiteWorkersMes, builds / limiteBuildsMes) * 100,
  );
  const cfGratis = peticiones <= limiteWorkersMes && builds <= limiteBuildsMes;
  const cfCosto = cfGratis ? 0 : null;

  // 2. AWS Lambda Always Free (1,000,000 req/mes + 400,000 GB-s/mes)
  const gbSegundos = peticiones * duracionSeg * memoriaGb;
  const limiteLambdaReq = 1_000_000;
  const limiteLambdaGbS = 400_000;
  const pctLambda = Math.round(
    Math.max(peticiones / limiteLambdaReq, gbSegundos / limiteLambdaGbS) * 100,
  );
  const reqExtraLambda = Math.max(0, peticiones - limiteLambdaReq);
  const gbSExtraLambda = Math.max(0, gbSegundos - limiteLambdaGbS);
  const costoLambda =
    Math.round(
      ((reqExtraLambda / 1_000_000) * 0.2 + gbSExtraLambda * 0.0000166667) * 100,
    ) / 100;

  // 3. Google Cloud Run Always Free (2,000,000 req/mes, 180,000 vCPU-s, 360,000 GiB-s)
  const vcpuSegundos = peticiones * duracionSeg;
  const limiteRunReq = 2_000_000;
  const limiteRunVcpu = 180_000;
  const limiteRunMem = 360_000;
  const pctRun = Math.round(
    Math.max(
      peticiones / limiteRunReq,
      vcpuSegundos / limiteRunVcpu,
      gbSegundos / limiteRunMem,
    ) * 100,
  );
  const runGratis =
    peticiones <= limiteRunReq &&
    vcpuSegundos <= limiteRunVcpu &&
    gbSegundos <= limiteRunMem;

  // 4. GitHub Actions (GitHub Free: públicos ilimitados; privados 2,000 min Linux 2-core/mes)
  const limiteMinPrivado = 2_000;
  const pctActions = raw.repoPrivado
    ? Math.round((minutosCi / limiteMinPrivado) * 100)
    : 0;
  const minExtra = raw.repoPrivado ? Math.max(0, minutosCi - limiteMinPrivado) : 0;
  const costoActions = Math.round(minExtra * 0.006 * 100) / 100;

  return [
    {
      id: 'cloudflare-pages-workers',
      nombre: 'Cloudflare Pages + Workers (Free)',
      categoria: 'Sitio estático y funciones edge',
      porcentajeGratisUsado: pctCloudflare,
      dentroDeGratis: cfGratis,
      costoEstimadoUsd: cfCosto,
      resumenLimite: 'Estático ilimitado · 500 builds/mes · 100,000 req/día en Workers',
      detalleCalculo: cfGratis
        ? `${builds}/500 builds y ${Math.round(peticiones / 30).toLocaleString('es-MX')}/100,000 req promedio al día.`
        : 'Supera 500 builds/mes o 100,000 req/día; requiere plan de pago (consulta tarifas vigentes).',
      urlOficial: 'https://developers.cloudflare.com/pages/platform/pricing/',
      fechaVerificacion: FECHA_VERIFICACION_PRECIOS,
    },
    {
      id: 'aws-lambda',
      nombre: 'AWS Lambda (Always Free)',
      categoria: 'Funciones serverless',
      porcentajeGratisUsado: pctLambda,
      dentroDeGratis: costoLambda === 0,
      costoEstimadoUsd: costoLambda,
      resumenLimite: '1,000,000 req/mes · 400,000 GB-segundos/mes',
      detalleCalculo: `${Math.round(gbSegundos).toLocaleString('es-MX')} GB-s consumidos (límite gratis: 400,000 GB-s).`,
      urlOficial: 'https://aws.amazon.com/lambda/pricing/',
      fechaVerificacion: FECHA_VERIFICACION_PRECIOS,
    },
    {
      id: 'google-cloud-run',
      nombre: 'Google Cloud Run (Always Free)',
      categoria: 'Contenedores serverless',
      porcentajeGratisUsado: pctRun,
      dentroDeGratis: runGratis,
      costoEstimadoUsd: runGratis ? 0 : null,
      resumenLimite: '2,000,000 req/mes · 180,000 vCPU-s · 360,000 GiB-s · 1 GB salida NA',
      detalleCalculo: runGratis
        ? `${Math.round(vcpuSegundos).toLocaleString('es-MX')} vCPU-s y ${Math.round(gbSegundos).toLocaleString('es-MX')} GiB-s dentro de cuota (requiere tarjeta en cuenta de facturación).`
        : 'Excede la cuota gratuita mensual de peticiones, vCPU-s o GiB-s; el excedente depende de la región (Tier 1 o Tier 2).',
      urlOficial: 'https://cloud.google.com/run/pricing',
      fechaVerificacion: FECHA_VERIFICACION_PRECIOS,
    },
    {
      id: 'github-actions',
      nombre: 'GitHub Actions (GitHub Free)',
      categoria: 'CI/CD y automatización',
      porcentajeGratisUsado: pctActions,
      dentroDeGratis: !raw.repoPrivado || minExtra === 0,
      costoEstimadoUsd: costoActions,
      resumenLimite: 'Repos públicos ilimitados · Repos privados: 2,000 min Linux (2-core)/mes',
      detalleCalculo: raw.repoPrivado
        ? `${minutosCi.toLocaleString('es-MX')}/2,000 min Linux en repo privado (~$0.006 USD/min adicional).`
        : 'Repositorio público: los runners estándar de GitHub no consumen cuota mensual.',
      urlOficial:
        'https://docs.github.com/en/billing/managing-billing-for-github-actions/about-billing-for-github-actions',
      fechaVerificacion: FECHA_VERIFICACION_PRECIOS,
    },
  ];
}

export function formatearUsd(valor: number | null): string {
  if (valor === null) return 'Plan de pago';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(valor);
}
