export type Cardinalidad = '1:1' | '1:N' | 'N:M';

export type EscenarioEr = {
  id: string;
  entidadA: string;
  atributosA: string[];
  entidadB: string;
  atributosB: string[];
  relacion: string;
  cardinalidadSugerida: Cardinalidad;
};

export type TablaPropuesta = {
  nombre: string;
  columnas: string[];
  nota: string;
};

export const ESCENARIOS_ER: readonly EscenarioEr[] = [
  {
    id: 'cliente-pedido',
    entidadA: 'Cliente',
    atributosA: ['nombre', 'correo'],
    entidadB: 'Pedido',
    atributosB: ['fecha', 'total'],
    relacion: 'realiza',
    cardinalidadSugerida: '1:N',
  },
  {
    id: 'estudiante-curso',
    entidadA: 'Estudiante',
    atributosA: ['nombre', 'matricula'],
    entidadB: 'Curso',
    atributosB: ['clave', 'titulo'],
    relacion: 'inscribe',
    cardinalidadSugerida: 'N:M',
  },
  {
    id: 'usuario-perfil',
    entidadA: 'Usuario',
    atributosA: ['correo', 'hash_clave'],
    entidadB: 'Perfil',
    atributosB: ['biografia', 'idioma'],
    relacion: 'tiene',
    cardinalidadSugerida: '1:1',
  },
];

function slugTabla(nombre: string): string {
  return nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

/** Traduce dos entidades y su cardinalidad (1:1, 1:N o N:M) en tablas relacionales con PK y FK. */
export function proponerTablasRelacionales(
  escenario: EscenarioEr,
  cardinalidad: Cardinalidad,
): { tablas: TablaPropuesta[]; regla: string } {
  const tablaA = slugTabla(escenario.entidadA);
  const tablaB = slugTabla(escenario.entidadB);
  const pkA = `${tablaA}_id`;
  const pkB = `${tablaB}_id`;

  if (cardinalidad === '1:1') {
    return {
      regla: 'En 1:1 se coloca una llave foránea con restricción UNIQUE en una de las tablas para impedir duplicados.',
      tablas: [
        {
          nombre: tablaA,
          columnas: [`${pkA} (PK)`, ...escenario.atributosA],
          nota: 'Entidad principal.',
        },
        {
          nombre: tablaB,
          columnas: [`${pkB} (PK)`, `${pkA} (FK, UNIQUE)`, ...escenario.atributosB],
          nota: `Referencia única hacia ${tablaA}(${pkA}).`,
        },
      ],
    };
  }

  if (cardinalidad === '1:N') {
    return {
      regla: 'En 1:N la llave foránea siempre viaja al lado «muchos» (N), nunca al lado «uno».',
      tablas: [
        {
          nombre: tablaA,
          columnas: [`${pkA} (PK)`, ...escenario.atributosA],
          nota: 'Lado «uno» (1).',
        },
        {
          nombre: tablaB,
          columnas: [`${pkB} (PK)`, `${pkA} (FK → ${tablaA})`, ...escenario.atributosB],
          nota: `Lado «muchos» (N): guarda la referencia a ${tablaA}.`,
        },
      ],
    };
  }

  const tablaIntermedia = `${tablaA}_${tablaB}`;
  return {
    regla: 'En N:M se crea una tabla intermedia con llave primaria compuesta por ambas llaves foráneas.',
    tablas: [
      {
        nombre: tablaA,
        columnas: [`${pkA} (PK)`, ...escenario.atributosA],
        nota: 'Primera entidad.',
      },
      {
        nombre: tablaB,
        columnas: [`${pkB} (PK)`, ...escenario.atributosB],
        nota: 'Segunda entidad.',
      },
      {
        nombre: tablaIntermedia,
        columnas: [`${pkA} (PK, FK → ${tablaA})`, `${pkB} (PK, FK → ${tablaB})`, 'fecha_registro'],
        nota: `Tabla puente que materializa la relación «${escenario.relacion}».`,
      },
    ],
  };
}
