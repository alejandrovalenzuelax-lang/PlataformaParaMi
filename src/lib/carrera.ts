export type MateriaAprobada = {
  clave: string;
  materia: string;
  periodo: string;
  calificacion: string;
};

export type UnidadTemario = {
  numero: number;
  unidad: string;
  temas: string;
};

export type TemarioMateria = {
  clave: string;
  basesAntes?: string;
  unidades: UnidadTemario[];
  proyecto?: string;
};

export type MateriaCarrera = {
  clave: string;
  nombre: string;
  bloque: string;
  bloqueIndice: number;
  requiere: string[];
  abreA: string[];
  adelantarRuta?: string;
  urlMateria?: string;
};

export type BloqueCarrera = {
  id: string;
  titulo: string;
  indice: number;
  materias: MateriaCarrera[];
};

export type AristaSeriacion = {
  desde: string;
  hacia: string;
  estricta: boolean;
};

export type BaseRecomendada = {
  numero: number;
  titulo: string;
  detalle: string;
  laPiden: string[];
  cuando: string;
};

export type MapaCarrera = {
  aprobadas: MateriaAprobada[];
  bloques: BloqueCarrera[];
  aristas: AristaSeriacion[];
  bases: BaseRecomendada[];
  observaciones: string[];
};

function limpiarMarkdown(texto: string): string {
  return texto
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .trim();
}

function dividirFilaTabla(linea: string): string[] {
  return linea
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((c) => c.trim());
}

function esSeparadorTabla(linea: string): boolean {
  return /^\|?[\s:-]+(\|[\s:-]+)+\|?$/.test(linea.trim());
}

function extraerClaves(celda: string): string[] {
  const limpia = limpiarMarkdown(celda);
  if (!limpia || limpia === '—' || limpia === '-') return [];
  return limpia
    .split(',')
    .map((s) => s.trim())
    .filter((s) => /^[A-Z]{2}\d{2}$/.test(s));
}

/** Parsea `docs/temarios/MAPA.md` en tiempo de compilación. */
export function leerMapaCarrera(mapaMd: string): MapaCarrera {
  const lineas = mapaMd.split(/\r?\n/);
  const aprobadas: MateriaAprobada[] = [];
  const bloques: BloqueCarrera[] = [];
  const bases: BaseRecomendada[] = [];
  const observaciones: string[] = [];

  let seccion = '';
  let bloqueActual: BloqueCarrera | null = null;
  let indiceBloque = 0;

  for (let i = 0; i < lineas.length; i++) {
    const linea = lineas[i].trim();

    if (linea.startsWith('## ')) {
      seccion = limpiarMarkdown(linea.slice(3));
      if (seccion.startsWith('Bloque actual')) {
        bloqueActual = { id: 'bloque-1', titulo: 'Bloque actual', indice: 0, materias: [] };
        bloques.push(bloqueActual);
        indiceBloque = 0;
      } else {
        bloqueActual = null;
      }
      continue;
    }

    if (linea.startsWith('### ')) {
      const tituloLimpio = limpiarMarkdown(linea.slice(4)).replace(/\s*·\s*temarios$/i, '').trim();
      indiceBloque++;
      bloqueActual = {
        id: `bloque-${indiceBloque + 1}`,
        titulo: tituloLimpio,
        indice: indiceBloque,
        materias: [],
      };
      bloques.push(bloqueActual);
      continue;
    }

    if (seccion === 'Lo que se ve en el mapa' && linea.startsWith('- ')) {
      observaciones.push(limpiarMarkdown(linea.slice(2)));
      continue;
    }

    if (!linea.startsWith('|') || esSeparadorTabla(linea)) continue;
    const celdas = dividirFilaTabla(linea);
    if (celdas[0] === 'Clave' || celdas[0] === '#') continue;

    if (seccion === 'Ya aprobadas' && celdas.length >= 4) {
      aprobadas.push({
        clave: limpiarMarkdown(celdas[0]),
        materia: limpiarMarkdown(celdas[1]),
        periodo: limpiarMarkdown(celdas[2]),
        calificacion: limpiarMarkdown(celdas[3]),
      });
    } else if (seccion.startsWith('Bloque actual') && bloqueActual && celdas.length >= 5) {
      const clave = limpiarMarkdown(celdas[0]);
      bloqueActual.materias.push({
        clave,
        nombre: limpiarMarkdown(celdas[1]),
        bloque: bloqueActual.titulo,
        bloqueIndice: bloqueActual.indice,
        requiere: extraerClaves(celdas[2]),
        abreA: extraerClaves(celdas[3]),
        urlMateria: `/materias/${clave.toLowerCase()}/`,
      });
    } else if (seccion === 'Bloques siguientes' && bloqueActual && celdas.length >= 4) {
      const clave = limpiarMarkdown(celdas[0]);
      const adelantar = limpiarMarkdown(celdas[3]);
      bloqueActual.materias.push({
        clave,
        nombre: limpiarMarkdown(celdas[1]),
        bloque: bloqueActual.titulo,
        bloqueIndice: bloqueActual.indice,
        requiere: extraerClaves(celdas[2]),
        abreA: [],
        adelantarRuta: adelantar && adelantar !== '—' ? adelantar : undefined,
      });
    } else if (seccion === 'Bases que complementar desde ahora' && celdas.length >= 4) {
      const numero = Number(celdas[0]);
      if (!Number.isInteger(numero)) continue;
      const rawBase = celdas[1];
      const negrita = /\*\*([^*]+)\*\*/.exec(rawBase);
      const titulo = negrita ? negrita[1].trim() : limpiarMarkdown(rawBase);
      const detalle = negrita
        ? limpiarMarkdown(rawBase.slice(negrita.index + negrita[0].length)).replace(/^\((.*)\)$/, '$1').trim()
        : '';
      const laPiden = extraerClaves(celdas[2]);
      bases.push({
        numero,
        titulo,
        detalle,
        laPiden,
        cuando: limpiarMarkdown(celdas[3]),
      });
    }
  }

  // Construye aristas de seriación evitando duplicados.
  const todasMaterias = new Map<string, MateriaCarrera>();
  for (const bloque of bloques) {
    for (const m of bloque.materias) todasMaterias.set(m.clave, m);
  }

  const aristasMap = new Map<string, AristaSeriacion>();

  // Aristas estrictas (columna Requiere).
  for (const materia of todasMaterias.values()) {
    for (const req of materia.requiere) {
      if (todasMaterias.has(req)) {
        const claveArista = `${req}->${materia.clave}`;
        aristasMap.set(claveArista, { desde: req, hacia: materia.clave, estricta: true });
        const origen = todasMaterias.get(req)!;
        if (!origen.abreA.includes(materia.clave)) origen.abreA.push(materia.clave);
      }
    }
  }

  // Aristas temáticas / preparación (columna Abre a del Bloque actual).
  for (const materia of todasMaterias.values()) {
    for (const destino of materia.abreA) {
      if (todasMaterias.has(destino)) {
        const claveArista = `${materia.clave}->${destino}`;
        if (!aristasMap.has(claveArista)) {
          aristasMap.set(claveArista, { desde: materia.clave, hacia: destino, estricta: false });
        }
      }
    }
  }

  return {
    aprobadas,
    bloques,
    aristas: [...aristasMap.values()],
    bases,
    observaciones,
  };
}

/** Parsea un archivo individual de temario (`docs/temarios/FP27.md`, etc.). */
export function leerTemarioIndividual(clave: string, md: string): TemarioMateria {
  const lineas = md.split(/\r?\n/);
  const unidades: UnidadTemario[] = [];
  let enUnidades = false;
  let enProyecto = false;
  const proyectoLineas: string[] = [];

  for (const raw of lineas) {
    const linea = raw.trim();
    if (linea.startsWith('## ')) {
      const h = limpiarMarkdown(linea.slice(3)).toLowerCase();
      enUnidades = h.startsWith('unidades');
      enProyecto = h.startsWith('proyecto');
      continue;
    }
    if (enUnidades && linea.startsWith('|') && !esSeparadorTabla(linea)) {
      const celdas = dividirFilaTabla(linea);
      const numero = Number(celdas[0]);
      if (Number.isInteger(numero) && celdas.length >= 3) {
        unidades.push({
          numero,
          unidad: limpiarMarkdown(celdas[1]),
          temas: limpiarMarkdown(celdas[2]),
        });
      }
    } else if (enProyecto && linea) {
      proyectoLineas.push(limpiarMarkdown(linea));
    }
  }

  return {
    clave: clave.toUpperCase(),
    unidades,
    proyecto: proyectoLineas.length ? proyectoLineas.join(' ') : undefined,
  };
}

/** Parsea un archivo de bloque (`docs/temarios/BLOQUE-2.md` .. `BLOQUE-5.md`). */
export function leerTemariosBloque(md: string): TemarioMateria[] {
  const secciones = md.split(/^##\s+/m).slice(1);
  const resultado: TemarioMateria[] = [];

  for (const seccion of secciones) {
    const lineas = seccion.split(/\r?\n/);
    const encabezado = lineas[0]?.trim() ?? '';
    const claveMatch = /^([A-Z]{2}\d{2})\s*·/.exec(encabezado);
    if (!claveMatch) continue;
    const clave = claveMatch[1];

    const unidades: UnidadTemario[] = [];
    let basesAntes: string | undefined;
    let proyecto: string | undefined;

    for (const raw of lineas.slice(1)) {
      const linea = raw.trim();
      if (linea.startsWith('**Bases antes:**')) {
        basesAntes = limpiarMarkdown(linea.replace('**Bases antes:**', ''));
      } else if (linea.startsWith('**Proyecto:**')) {
        proyecto = limpiarMarkdown(linea.replace('**Proyecto:**', ''));
      } else if (linea.startsWith('|') && !esSeparadorTabla(linea)) {
        const celdas = dividirFilaTabla(linea);
        const numero = Number(celdas[0]);
        if (Number.isInteger(numero) && celdas.length >= 3) {
          unidades.push({
            numero,
            unidad: limpiarMarkdown(celdas[1]),
            temas: limpiarMarkdown(celdas[2]),
          });
        }
      }
    }

    resultado.push({ clave, basesAntes, unidades, proyecto });
  }

  return resultado;
}

/** Asocia cada base de MAPA.md con enlaces reales a `/ruta/...` existentes en el sitio. */
export function enlazarBaseConRuta(
  tituloBase: string,
  rutasPublicadas: readonly { id: string; titulo: string }[],
): { texto: string; href: string }[] {
  const normalizado = tituloBase.toLowerCase();
  const existe = (prefijo: string) => rutasPublicadas.find((r) => r.id.startsWith(prefijo));
  const enlaces: { texto: string; href: string }[] = [];

  const agregar = (prefijo: string, respaldoHref: string, respaldoTexto: string) => {
    const encontrada = existe(prefijo);
    if (encontrada) {
      enlaces.push({ texto: encontrada.titulo, href: `/ruta/${encontrada.id}/` });
    } else {
      enlaces.push({ texto: respaldoTexto, href: respaldoHref });
    }
  };

  if (normalizado.includes('terminal') || normalizado.includes('git')) {
    agregar('fundamentos/01-', '/ruta/#fundamentos', 'Fundamentos · Terminal');
    agregar('fundamentos/02-', '/ruta/#fundamentos', 'Fundamentos · Git');
  } else if (normalizado.includes('discretas')) {
    agregar('fundamentos/03-', '/ruta/#fundamentos', 'Lógica y demostraciones');
    agregar('fundamentos/04-', '/ruta/#fundamentos', 'Conjuntos, relaciones y grafos');
    agregar('fundamentos/05-', '/ruta/#fundamentos', 'Aritmética modular');
  } else if (normalizado.includes('python')) {
    agregar('fundamentos/06-', '/ruta/#fundamentos', 'Python desde cero');
    agregar('ml/01-', '/ruta/#ml', 'Datos con pandas');
  } else if (normalizado.includes('redes')) {
    agregar('fundamentos/09-', '/ruta/#fundamentos', 'Camino Fundamentos · Redes');
  } else if (normalizado.includes('sql')) {
    agregar('fullstack/06-', '/ruta/#fullstack', 'Camino Fullstack · SQL');
  } else if (normalizado.includes('estructuras de datos')) {
    agregar('fundamentos/11-', '/ruta/#fundamentos', 'Camino Fundamentos · Estructuras de datos');
  } else if (normalizado.includes('c básico')) {
    agregar('fundamentos/08-', '/ruta/#fundamentos', 'Camino Fundamentos · C y memoria');
  } else if (normalizado.includes('álgebra') || normalizado.includes('algebra')) {
    agregar('ml/02-', '/ruta/#ml', 'Estadística y probabilidad');
    agregar('ml/03-', '/ruta/#ml', 'Álgebra lineal');
  } else {
    enlaces.push({ texto: 'Ver ruta completa', href: '/ruta/' });
  }

  return enlaces;
}
