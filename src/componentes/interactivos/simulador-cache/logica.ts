export type PoliticaMapeo = 'directo' | 'asociativo-2';

export interface LineaCache {
  valida: boolean;
  etiqueta: number | null;
  direccionGuardada: number | null;
  ultimoUso: number;
}

export interface EventoAcceso {
  paso: number;
  direccion: number;
  conjunto: number;
  etiqueta: number;
  via: number;
  acierto: boolean;
  reemplazoDireccion: number | null;
}

export interface EstadoCache {
  numLineas: number;
  politica: PoliticaMapeo;
  numConjuntos: number;
  vias: number;
  conjuntos: LineaCache[][];
  aciertos: number;
  fallos: number;
  reloj: number;
  historial: EventoAcceso[];
}

export const SECUENCIAS_CACHE: { id: string; nombre: string; descripcion: string; direcciones: number[] }[] = [
  {
    id: 'espacial',
    nombre: 'Recorrido secuencial',
    descripcion: 'Accede direcciones consecutivas y vuelve a leerlas (aprovecha localidad temporal).',
    direcciones: [0, 1, 2, 3, 0, 1, 2, 3],
  },
  {
    id: 'conflicto',
    nombre: 'Conflicto de mapeo directo',
    descripcion: 'Alterna direcciones 0 y 4: en mapeo directo de 4 líneas se expulsan entre sí; en 2 vías conviven.',
    direcciones: [0, 4, 0, 4, 0, 4],
  },
  {
    id: 'bucle',
    nombre: 'Bucle con variable fija',
    descripcion: 'Lee una variable caliente (dir. 2) junto con un arreglo pequeño.',
    direcciones: [2, 8, 2, 9, 2, 8, 2, 9],
  },
];

export function crearCache(numLineas = 4, politica: PoliticaMapeo = 'directo'): EstadoCache {
  const vias = politica === 'asociativo-2' ? 2 : 1;
  const numConjuntos = Math.max(1, Math.floor(numLineas / vias));
  const conjuntos: LineaCache[][] = Array.from({ length: numConjuntos }, () =>
    Array.from({ length: vias }, () => ({
      valida: false,
      etiqueta: null,
      direccionGuardada: null,
      ultimoUso: 0,
    })),
  );

  return {
    numLineas,
    politica,
    numConjuntos,
    vias,
    conjuntos,
    aciertos: 0,
    fallos: 0,
    reloj: 0,
    historial: [],
  };
}

export function accederMemoria(estado: EstadoCache, direccionCruda: number): EstadoCache {
  const direccion = Math.max(0, Math.min(31, Math.floor(direccionCruda)));
  const reloj = estado.reloj + 1;
  const conjuntoIdx = direccion % estado.numConjuntos;
  const etiqueta = Math.floor(direccion / estado.numConjuntos);

  const conjuntos = estado.conjuntos.map((c) => c.map((l) => ({ ...l })));
  const conjunto = conjuntos[conjuntoIdx];

  // Buscar acierto (hit)
  const viaAcierto = conjunto.findIndex((l) => l.valida && l.etiqueta === etiqueta);
  if (viaAcierto !== -1) {
    conjunto[viaAcierto].ultimoUso = reloj;
    const evento: EventoAcceso = {
      paso: reloj,
      direccion,
      conjunto: conjuntoIdx,
      etiqueta,
      via: viaAcierto,
      acierto: true,
      reemplazoDireccion: null,
    };
    return {
      ...estado,
      conjuntos,
      aciertos: estado.aciertos + 1,
      reloj,
      historial: [evento, ...estado.historial].slice(0, 12),
    };
  }

  // Fallo (miss): buscar línea libre o expulsar la menos usada recientemente (LRU)
  let viaDestino = conjunto.findIndex((l) => !l.valida);
  if (viaDestino === -1) {
    viaDestino = 0;
    for (let i = 1; i < conjunto.length; i++) {
      if (conjunto[i].ultimoUso < conjunto[viaDestino].ultimoUso) {
        viaDestino = i;
      }
    }
  }

  const reemplazoDireccion = conjunto[viaDestino].valida ? conjunto[viaDestino].direccionGuardada : null;
  conjunto[viaDestino] = {
    valida: true,
    etiqueta,
    direccionGuardada: direccion,
    ultimoUso: reloj,
  };

  const evento: EventoAcceso = {
    paso: reloj,
    direccion,
    conjunto: conjuntoIdx,
    etiqueta,
    via: viaDestino,
    acierto: false,
    reemplazoDireccion,
  };

  return {
    ...estado,
    conjuntos,
    fallos: estado.fallos + 1,
    reloj,
    historial: [evento, ...estado.historial].slice(0, 12),
  };
}

export function calcularTasaAcierto(estado: EstadoCache): number {
  const total = estado.aciertos + estado.fallos;
  if (total === 0) return 0;
  return Math.round((estado.aciertos / total) * 100);
}
