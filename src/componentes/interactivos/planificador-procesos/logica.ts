export type AlgoritmoPlanificacion = 'FCFS' | 'SJF' | 'RR';

export type ProcesoEntrada = {
  id: string;
  llegada: number;
  rafaga: number;
};

export type SegmentoCpu = {
  proceso: string;
  inicio: number;
  fin: number;
};

export type MetricaProceso = {
  id: string;
  llegada: number;
  rafaga: number;
  fin: number;
  retorno: number;
  espera: number;
};

export type ResultadoPlanificacion = {
  algoritmo: AlgoritmoPlanificacion;
  quantum?: number;
  segmentos: SegmentoCpu[];
  metricas: MetricaProceso[];
  tiempoTotal: number;
  esperaPromedio: number;
  retornoPromedio: number;
};

export const PROCESOS_EJEMPLO: readonly ProcesoEntrada[] = [
  { id: 'P1', llegada: 0, rafaga: 8 },
  { id: 'P2', llegada: 1, rafaga: 4 },
  { id: 'P3', llegada: 2, rafaga: 2 },
  { id: 'P4', llegada: 3, rafaga: 5 },
];

function redondear(n: number): number {
  return Math.round(n * 100) / 100;
}

export function simularPlanificacion(
  procesos: readonly ProcesoEntrada[],
  algoritmo: AlgoritmoPlanificacion,
  quantum = 2,
): ResultadoPlanificacion {
  const lista = [...procesos].sort((a, b) => a.llegada - b.llegada || a.id.localeCompare(b.id));
  const segmentos: SegmentoCpu[] = [];
  const finPorId = new Map<string, number>();

  if (algoritmo === 'FCFS') {
    let t = 0;
    for (const p of lista) {
      if (t < p.llegada) t = p.llegada;
      segmentos.push({ proceso: p.id, inicio: t, fin: t + p.rafaga });
      t += p.rafaga;
      finPorId.set(p.id, t);
    }
  } else if (algoritmo === 'SJF') {
    const pendientes = [...lista];
    let t = 0;
    while (pendientes.length > 0) {
      const listos = pendientes.filter((p) => p.llegada <= t);
      if (listos.length === 0) {
        t = pendientes[0].llegada;
        continue;
      }
      listos.sort((a, b) => a.rafaga - b.rafaga || a.llegada - b.llegada || a.id.localeCompare(b.id));
      const elegido = listos[0];
      const idx = pendientes.findIndex((p) => p.id === elegido.id);
      pendientes.splice(idx, 1);
      segmentos.push({ proceso: elegido.id, inicio: t, fin: t + elegido.rafaga });
      t += elegido.rafaga;
      finPorId.set(elegido.id, t);
    }
  } else {
    const q = Math.max(1, Math.min(10, Math.round(quantum)));
    const restante = new Map(lista.map((p) => [p.id, p.rafaga]));
    const cola: ProcesoEntrada[] = [];
    let siguiente = 0;
    let t = 0;

    const encolarLlegados = () => {
      while (siguiente < lista.length && lista[siguiente].llegada <= t) {
        cola.push(lista[siguiente]);
        siguiente++;
      }
    };

    encolarLlegados();
    while (cola.length > 0 || siguiente < lista.length) {
      if (cola.length === 0) {
        t = lista[siguiente].llegada;
        encolarLlegados();
      }
      const actual = cola.shift()!;
      const rem = restante.get(actual.id)!;
      const paso = Math.min(q, rem);
      segmentos.push({ proceso: actual.id, inicio: t, fin: t + paso });
      t += paso;
      restante.set(actual.id, rem - paso);
      encolarLlegados();
      if (rem - paso > 0) {
        cola.push(actual);
      } else {
        finPorId.set(actual.id, t);
      }
    }
  }

  const metricas: MetricaProceso[] = lista.map((p) => {
    const fin = finPorId.get(p.id) ?? p.llegada + p.rafaga;
    const retorno = fin - p.llegada;
    const espera = retorno - p.rafaga;
    return { id: p.id, llegada: p.llegada, rafaga: p.rafaga, fin, retorno, espera };
  });

  const tiempoTotal = segmentos.reduce((max, s) => Math.max(max, s.fin), 0);
  const esperaPromedio = metricas.length
    ? redondear(metricas.reduce((acc, m) => acc + m.espera, 0) / metricas.length)
    : 0;
  const retornoPromedio = metricas.length
    ? redondear(metricas.reduce((acc, m) => acc + m.retorno, 0) / metricas.length)
    : 0;

  return {
    algoritmo,
    quantum: algoritmo === 'RR' ? Math.max(1, Math.min(10, Math.round(quantum))) : undefined,
    segmentos,
    metricas,
    tiempoTotal,
    esperaPromedio,
    retornoPromedio,
  };
}
