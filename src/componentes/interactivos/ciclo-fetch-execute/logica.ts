export type FaseCiclo = 'BUSCAR' | 'DECODIFICAR' | 'EJECUTAR' | 'ESCRIBIR';

export type CodigoOperacion = 'LOAD' | 'ADD' | 'SUB' | 'STORE' | 'HALT';

export interface CeldaMemoria {
  direccion: number;
  tipo: 'instruccion' | 'dato';
  opcode?: CodigoOperacion;
  operando?: number;
  valor?: number;
  texto: string;
}

export interface EstadoCpu {
  pc: number;
  ir: string;
  mar: number;
  mdr: string;
  acc: number;
  fase: FaseCiclo;
  ciclo: number;
  detenido: boolean;
  memoria: CeldaMemoria[];
  busActivo: 'ninguno' | 'pc-a-ram' | 'ram-a-ir' | 'alu' | 'acc-a-ram';
  explicacion: string;
}

export const PROGRAMA_INICIAL: CeldaMemoria[] = [
  { direccion: 0, tipo: 'instruccion', opcode: 'LOAD', operando: 4, texto: 'LOAD [4]' },
  { direccion: 1, tipo: 'instruccion', opcode: 'ADD', operando: 5, texto: 'ADD [5]' },
  { direccion: 2, tipo: 'instruccion', opcode: 'STORE', operando: 6, texto: 'STORE [6]' },
  { direccion: 3, tipo: 'instruccion', opcode: 'HALT', texto: 'HALT' },
  { direccion: 4, tipo: 'dato', valor: 5, texto: 'Dato: 5' },
  { direccion: 5, tipo: 'dato', valor: 7, texto: 'Dato: 7' },
  { direccion: 6, tipo: 'dato', valor: 0, texto: 'Dato: 0' },
];

export function crearEstadoInicialCpu(): EstadoCpu {
  return {
    pc: 0,
    ir: '—',
    mar: 0,
    mdr: '—',
    acc: 0,
    fase: 'BUSCAR',
    ciclo: 1,
    detenido: false,
    memoria: PROGRAMA_INICIAL.map((c) => ({ ...c })),
    busActivo: 'ninguno',
    explicacion: 'Listo para iniciar. El contador de programa (PC) apunta a la dirección 0.',
  };
}

/**
 * Avanza exactamente una micro-etapa del ciclo Fetch → Decode → Execute → Write-back.
 */
export function avanzarPasoCpu(estado: EstadoCpu): EstadoCpu {
  if (estado.detenido) return estado;

  const memoria = estado.memoria.map((c) => ({ ...c }));
  const celdaActual = memoria[estado.pc];

  if (!celdaActual || celdaActual.tipo !== 'instruccion') {
    return {
      ...estado,
      detenido: true,
      busActivo: 'ninguno',
      explicacion: 'No hay más instrucciones válidas. El procesador se detiene.',
    };
  }

  if (estado.fase === 'BUSCAR') {
    return {
      ...estado,
      mar: estado.pc,
      mdr: celdaActual.texto,
      ir: celdaActual.texto,
      fase: 'DECODIFICAR',
      busActivo: 'pc-a-ram',
      explicacion: `Búsqueda (Fetch): el CPU lee la dirección ${estado.pc} de RAM y carga "${celdaActual.texto}" en el registro IR.`,
    };
  }

  if (estado.fase === 'DECODIFICAR') {
    const op = celdaActual.opcode;
    const arg = celdaActual.operando;
    let desc = '';
    if (op === 'LOAD') desc = `La unidad de control decodifica LOAD: traerá el valor de RAM[${arg}] al acumulador.`;
    else if (op === 'ADD') desc = `La unidad de control decodifica ADD: sumará RAM[${arg}] con el acumulador en la ALU.`;
    else if (op === 'SUB') desc = `La unidad de control decodifica SUB: restará RAM[${arg}] del acumulador en la ALU.`;
    else if (op === 'STORE') desc = `La unidad de control decodifica STORE: guardará el acumulador en RAM[${arg}].`;
    else desc = 'La unidad de control decodifica HALT: finalizará el programa.';

    return {
      ...estado,
      fase: 'EJECUTAR',
      busActivo: 'ram-a-ir',
      explicacion: `Decodificación (Decode): ${desc}`,
    };
  }

  if (estado.fase === 'EJECUTAR') {
    const op = celdaActual.opcode;
    const arg = celdaActual.operando ?? 0;

    if (op === 'HALT') {
      return {
        ...estado,
        detenido: true,
        busActivo: 'ninguno',
        explicacion: 'Ejecución: instrucción HALT alcanzada. Programa completado con resultado en RAM[6].',
      };
    }

    if (op === 'LOAD') {
      const dato = memoria[arg]?.valor ?? 0;
      return {
        ...estado,
        mar: arg,
        mdr: String(dato),
        acc: dato,
        fase: 'ESCRIBIR',
        busActivo: 'alu',
        explicacion: `Ejecución (Execute): se lee RAM[${arg}] = ${dato} y se coloca en el acumulador (ACC = ${dato}).`,
      };
    }

    if (op === 'ADD') {
      const dato = memoria[arg]?.valor ?? 0;
      const nuevoAcc = estado.acc + dato;
      return {
        ...estado,
        mar: arg,
        mdr: String(dato),
        acc: nuevoAcc,
        fase: 'ESCRIBIR',
        busActivo: 'alu',
        explicacion: `Ejecución (Execute): la ALU suma ACC (${estado.acc}) + RAM[${arg}] (${dato}) = ${nuevoAcc}.`,
      };
    }

    if (op === 'SUB') {
      const dato = memoria[arg]?.valor ?? 0;
      const nuevoAcc = estado.acc - dato;
      return {
        ...estado,
        mar: arg,
        mdr: String(dato),
        acc: nuevoAcc,
        fase: 'ESCRIBIR',
        busActivo: 'alu',
        explicacion: `Ejecución (Execute): la ALU resta ACC (${estado.acc}) - RAM[${arg}] (${dato}) = ${nuevoAcc}.`,
      };
    }

    // STORE
    memoria[arg] = {
      ...memoria[arg],
      valor: estado.acc,
      texto: `Dato: ${estado.acc}`,
    };
    return {
      ...estado,
      memoria,
      mar: arg,
      mdr: String(estado.acc),
      fase: 'ESCRIBIR',
      busActivo: 'acc-a-ram',
      explicacion: `Ejecución (Execute): se escribe ACC (${estado.acc}) en RAM[${arg}].`,
    };
  }

  // ESCRIBIR -> avanza PC y prepara siguiente ciclo
  const siguientePc = estado.pc + 1;
  return {
    ...estado,
    pc: siguientePc,
    fase: 'BUSCAR',
    ciclo: estado.ciclo + 1,
    busActivo: 'ninguno',
    explicacion: `Actualización: PC avanza a ${siguientePc} para iniciar el ciclo #${estado.ciclo + 1}.`,
  };
}
