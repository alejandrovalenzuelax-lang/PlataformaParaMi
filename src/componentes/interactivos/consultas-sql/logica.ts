export type ValorCelda = string | number;
export type FilaTabla = Record<string, ValorCelda>;

export interface ResultadoSql {
  ok: true;
  columnas: string[];
  filas: FilaTabla[];
  totalFilas: number;
}

export interface ErrorSql {
  ok: false;
  mensaje: string;
}

export type RespuestaSql = ResultadoSql | ErrorSql;

export interface EjemploSql {
  id: string;
  titulo: string;
  consulta: string;
}

export const TABLA_CLIENTES: FilaTabla[] = [
  { id: 1, nombre: 'Café de ejemplo A', ciudad: 'Aguascalientes' },
  { id: 2, nombre: 'Panadería de ejemplo B', ciudad: 'Guadalajara' },
  { id: 3, nombre: 'Taller de ejemplo C', ciudad: 'Aguascalientes' },
  { id: 4, nombre: 'Librería de ejemplo D', ciudad: 'León' },
];

export const TABLA_PEDIDOS: FilaTabla[] = [
  { id: 101, cliente_id: 1, producto: 'Sitio web básico', categoria: 'web', total: 4500, estado: 'pagado' },
  { id: 102, cliente_id: 1, producto: 'Mantenimiento mensual', categoria: 'soporte', total: 1200, estado: 'pagado' },
  { id: 103, cliente_id: 2, producto: 'Catálogo en línea', categoria: 'web', total: 6800, estado: 'pagado' },
  { id: 104, cliente_id: 3, producto: 'Formulario de citas', categoria: 'web', total: 3200, estado: 'pendiente' },
  { id: 105, cliente_id: 2, producto: 'Mantenimiento mensual', categoria: 'soporte', total: 1200, estado: 'pendiente' },
  { id: 106, cliente_id: 4, producto: 'Tablero de ventas', categoria: 'datos', total: 5400, estado: 'pagado' },
];

export const BASE_EJEMPLO: Record<string, FilaTabla[]> = {
  clientes: TABLA_CLIENTES,
  pedidos: TABLA_PEDIDOS,
};

export const EJEMPLOS_SQL: EjemploSql[] = [
  {
    id: 'todos',
    titulo: 'Pedidos pagados ordenados',
    consulta: "SELECT id, producto, total FROM pedidos WHERE estado = 'pagado' ORDER BY total DESC",
  },
  {
    id: 'join',
    titulo: 'JOIN clientes y pedidos',
    consulta:
      'SELECT clientes.nombre, pedidos.producto, pedidos.total FROM pedidos JOIN clientes ON pedidos.cliente_id = clientes.id ORDER BY pedidos.total DESC',
  },
  {
    id: 'groupby',
    titulo: 'GROUP BY por categoría',
    consulta:
      'SELECT categoria, COUNT(*) AS cantidad, SUM(total) AS ingresos FROM pedidos GROUP BY categoria ORDER BY ingresos DESC',
  },
  {
    id: 'join-group',
    titulo: 'Total por cliente (JOIN + GROUP BY)',
    consulta:
      "SELECT clientes.nombre, COUNT(*) AS pedidos, SUM(pedidos.total) AS acumulado FROM pedidos JOIN clientes ON pedidos.cliente_id = clientes.id WHERE pedidos.estado = 'pagado' GROUP BY clientes.nombre ORDER BY acumulado DESC",
  },
];

function obtenerValor(fila: FilaTabla, clave: string): ValorCelda | undefined {
  if (clave in fila) return fila[clave];
  const sufijo = `.${clave}`;
  const encontrada = Object.keys(fila).find((k) => k.endsWith(sufijo));
  return encontrada ? fila[encontrada] : undefined;
}

function prefijarTabla(nombreTabla: string, filas: FilaTabla[]): FilaTabla[] {
  return filas.map((fila) => {
    const copia: FilaTabla = {};
    for (const [k, v] of Object.entries(fila)) {
      copia[`${nombreTabla}.${k}`] = v;
      if (!(k in copia)) copia[k] = v;
    }
    return copia;
  });
}

function parsearLiteral(bruto: string): ValorCelda {
  const limpio = bruto.trim();
  if ((limpio.startsWith("'") && limpio.endsWith("'")) || (limpio.startsWith('"') && limpio.endsWith('"'))) {
    return limpio.slice(1, -1);
  }
  const num = Number(limpio);
  if (!Number.isNaN(num) && limpio !== '') return num;
  return limpio;
}

function evaluarCondicionSimple(fila: FilaTabla, expr: string): boolean {
  const coincidencia = expr.trim().match(/^([a-zA-Z_][a-zA-Z0-9_.]*)\s*(=|!=|<>|>=|<=|>|<)\s*(.+)$/);
  if (!coincidencia) {
    throw new Error(`Condición WHERE no reconocida: "${expr.trim()}". Usa formato columna = valor.`);
  }
  const [, columna, operador, literalBruto] = coincidencia;
  const izq = obtenerValor(fila, columna);
  if (izq === undefined) {
    throw new Error(`La columna "${columna}" no existe en las tablas consultadas.`);
  }
  const der = parsearLiteral(literalBruto);

  switch (operador) {
    case '=':
      return String(izq).toLowerCase() === String(der).toLowerCase();
    case '!=':
    case '<>':
      return String(izq).toLowerCase() !== String(der).toLowerCase();
    case '>':
      return Number(izq) > Number(der);
    case '>=':
      return Number(izq) >= Number(der);
    case '<':
      return Number(izq) < Number(der);
    case '<=':
      return Number(izq) <= Number(der);
    default:
      return false;
  }
}

function evaluarWhere(fila: FilaTabla, clausulaWhere: string): boolean {
  const gruposOr = clausulaWhere.split(/\s+OR\s+/i);
  return gruposOr.some((grupo) => {
    const partesAnd = grupo.split(/\s+AND\s+/i);
    return partesAnd.every((parte) => evaluarCondicionSimple(fila, parte));
  });
}

interface ColumnaSelect {
  expresion: string;
  alias: string;
  agregacion?: { fn: 'COUNT' | 'SUM' | 'AVG'; campo: string };
}

function parsearSelect(listaCampos: string): ColumnaSelect[] {
  return listaCampos.split(',').map((item) => {
    const limpio = item.trim();
    const matchAlias = limpio.match(/^(.+?)\s+AS\s+([a-zA-Z_][a-zA-Z0-9_]*)$/i);
    const expresion = (matchAlias ? matchAlias[1] : limpio).trim();
    const alias = (matchAlias ? matchAlias[2] : expresion).trim();
    const matchAgg = expresion.match(/^(COUNT|SUM|AVG)\(\s*(\*|[a-zA-Z_][a-zA-Z0-9_.]*)\s*\)$/i);

    if (matchAgg) {
      return {
        expresion,
        alias,
        agregacion: {
          fn: matchAgg[1].toUpperCase() as 'COUNT' | 'SUM' | 'AVG',
          campo: matchAgg[2],
        },
      };
    }
    return { expresion, alias };
  });
}

function calcularAgregacion(
  grupo: FilaTabla[],
  agg: { fn: 'COUNT' | 'SUM' | 'AVG'; campo: string },
): number {
  if (agg.fn === 'COUNT') return grupo.length;
  const valores = grupo.map((f) => Number(obtenerValor(f, agg.campo) ?? 0));
  const suma = valores.reduce((a, b) => a + b, 0);
  if (agg.fn === 'SUM') return Math.round(suma * 100) / 100;
  return grupo.length === 0 ? 0 : Math.round((suma / grupo.length) * 100) / 100;
}

export function ejecutarConsultaSql(
  sqlOriginal: string,
  base: Record<string, FilaTabla[]> = BASE_EJEMPLO,
): RespuestaSql {
  try {
    const sql = sqlOriginal.trim().replace(/;+\s*$/, '').replace(/\s+/g, ' ');
    if (!sql) {
      return { ok: false, mensaje: 'Escribe una consulta SELECT para ejecutar.' };
    }
    if (!/^SELECT\s+/i.test(sql)) {
      return {
        ok: false,
        mensaje: 'Este simulador solo permite consultas de lectura (SELECT).',
      };
    }

    const regex =
      /^SELECT\s+(.+?)\s+FROM\s+([a-zA-Z_][a-zA-Z0-9_]*)(?:\s+(?:INNER\s+)?JOIN\s+([a-zA-Z_][a-zA-Z0-9_]*)\s+ON\s+([a-zA-Z0-9_.]+)\s*=\s*([a-zA-Z0-9_.]+))?(?:\s+WHERE\s+(.+?))?(?:\s+GROUP\s+BY\s+([a-zA-Z0-9_.]+))?(?:\s+ORDER\s+BY\s+([a-zA-Z0-9_.]+)(?:\s+(ASC|DESC))?)?(?:\s+LIMIT\s+(\d+))?$/i;

    const match = sql.match(regex);
    if (!match) {
      return {
        ok: false,
        mensaje:
          'Sintaxis no reconocida. Usa: SELECT columnas FROM tabla [JOIN otra ON a = b] [WHERE condición] [GROUP BY col] [ORDER BY col ASC|DESC] [LIMIT n].',
      };
    }

    const [
      ,
      selectBruto,
      tablaBaseNombre,
      tablaJoinNombre,
      joinIzq,
      joinDer,
      whereBruto,
      groupByCol,
      orderByCol,
      orderDir,
      limitBruto,
    ] = match;

    const tablaBaseClave = tablaBaseNombre.toLowerCase();
    if (!(tablaBaseClave in base)) {
      return {
        ok: false,
        mensaje: `Tabla "${tablaBaseNombre}" no encontrada. Tablas disponibles: ${Object.keys(base).join(', ')}.`,
      };
    }

    let filas = prefijarTabla(tablaBaseClave, base[tablaBaseClave]);

    if (tablaJoinNombre) {
      const tablaJoinClave = tablaJoinNombre.toLowerCase();
      if (!(tablaJoinClave in base)) {
        return {
          ok: false,
          mensaje: `Tabla "${tablaJoinNombre}" no encontrada en JOIN. Disponibles: ${Object.keys(base).join(', ')}.`,
        };
      }
      const filasDer = prefijarTabla(tablaJoinClave, base[tablaJoinClave]);
      const combinadas: FilaTabla[] = [];

      for (const fIzq of filas) {
        for (const fDer of filasDer) {
          const fusion: FilaTabla = { ...fDer, ...fIzq };
          const vIzq = obtenerValor(fusion, joinIzq);
          const vDer = obtenerValor(fusion, joinDer);
          if (vIzq !== undefined && vDer !== undefined && String(vIzq) === String(vDer)) {
            combinadas.push(fusion);
          }
        }
      }
      filas = combinadas;
    }

    if (whereBruto) {
      filas = filas.filter((f) => evaluarWhere(f, whereBruto));
    }

    const columnasSelect = parsearSelect(selectBruto);
    const tieneAgregacion = columnasSelect.some((c) => Boolean(c.agregacion));

    let salida: FilaTabla[] = [];
    let nombresColumnas: string[] = [];

    if (groupByCol || tieneAgregacion) {
      const grupos = new Map<string, FilaTabla[]>();
      if (groupByCol) {
        for (const fila of filas) {
          const clave = String(obtenerValor(fila, groupByCol) ?? '');
          const lista = grupos.get(clave) ?? [];
          lista.push(fila);
          grupos.set(clave, lista);
        }
      } else {
        grupos.set('__todo__', filas);
      }

      nombresColumnas = columnasSelect.map((c) => c.alias);
      for (const grupoFilas of grupos.values()) {
        const nueva: FilaTabla = {};
        for (const col of columnasSelect) {
          if (col.agregacion) {
            nueva[col.alias] = calcularAgregacion(grupoFilas, col.agregacion);
          } else {
            const val = grupoFilas[0] ? obtenerValor(grupoFilas[0], col.expresion) : '';
            if (val === undefined) {
              throw new Error(`La columna "${col.expresion}" no existe.`);
            }
            nueva[col.alias] = val;
          }
        }
        salida.push(nueva);
      }
    } else if (columnasSelect.length === 1 && columnasSelect[0].expresion === '*') {
      const baseOriginal = base[tablaBaseClave];
      nombresColumnas = baseOriginal[0] ? Object.keys(baseOriginal[0]) : [];
      salida = filas.map((f) => {
        const limpia: FilaTabla = {};
        for (const col of nombresColumnas) {
          limpia[col] = obtenerValor(f, `${tablaBaseClave}.${col}`) ?? '';
        }
        return limpia;
      });
    } else {
      nombresColumnas = columnasSelect.map((c) => c.alias);
      salida = filas.map((f) => {
        const nueva: FilaTabla = {};
        for (const col of columnasSelect) {
          const val = obtenerValor(f, col.expresion);
          if (val === undefined) {
            throw new Error(`La columna "${col.expresion}" no existe.`);
          }
          nueva[col.alias] = val;
        }
        return nueva;
      });
    }

    if (orderByCol) {
      const desc = orderDir?.toUpperCase() === 'DESC';
      salida.sort((a, b) => {
        const va = obtenerValor(a, orderByCol) ?? '';
        const vb = obtenerValor(b, orderByCol) ?? '';
        const cmp =
          typeof va === 'number' && typeof vb === 'number'
            ? va - vb
            : String(va).localeCompare(String(vb), 'es-MX');
        return desc ? -cmp : cmp;
      });
    }

    if (limitBruto) {
      const limite = Number(limitBruto);
      salida = salida.slice(0, limite);
    }

    return {
      ok: true,
      columnas: nombresColumnas,
      filas: salida,
      totalFilas: salida.length,
    };
  } catch (error) {
    return {
      ok: false,
      mensaje: error instanceof Error ? error.message : 'Error al ejecutar la consulta SQL.',
    };
  }
}
