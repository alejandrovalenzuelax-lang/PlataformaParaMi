import type { ContenidoTarjeta } from './repaso';

export type PreguntaExamen = {
  id: string;
  leccion: string;
  unidad: string;
  ordenUnidad: number;
  enunciado: string;
  opciones: string[];
  correcta: number;
  explicacion: string[];
};

export type ResultadoUnidad = {
  leccion: string;
  unidad: string;
  ordenUnidad: number;
  aciertos: number;
  total: number;
  porcentaje: number;
};

export type ResultadoExamen = {
  id: string;
  materia: string;
  fecha: string;
  aciertos: number;
  total: number;
  duracionSegundos: number;
  conTiempo: boolean;
  porUnidad: ResultadoUnidad[];
};

/** Lee un arreglo literal de cadenas JS (como opciones={[...]} o explicacion={[...]}) sin usar eval. */
function leerArregloCadenas(fuente: string): string[] | null {
  const cadenas: string[] = [];
  let i = 0;
  const n = fuente.length;

  while (i < n) {
    while (i < n && /[\s,]/.test(fuente[i])) i++;
    if (i >= n) break;
    const comilla = fuente[i];
    if (comilla !== '"' && comilla !== "'" && comilla !== '`') return null;
    i++;
    let texto = '';
    let cerrada = false;
    while (i < n) {
      const ch = fuente[i];
      if (ch === '\\' && i + 1 < n) {
        const sig = fuente[i + 1];
        if (sig === 'n') texto += '\n';
        else if (sig === 't') texto += '\t';
        else texto += sig;
        i += 2;
        continue;
      }
      if (ch === comilla) {
        cerrada = true;
        i++;
        break;
      }
      texto += ch;
      i++;
    }
    if (!cerrada) return null;
    cadenas.push(texto);
  }
  return cadenas;
}

/** Extrae el bloque balanceado entre `[` y `]` para una prop JSX como `opciones={[...]}`. */
function extraerPropArreglo(atributos: string, nombre: string): string[] | null {
  const patron = new RegExp(`${nombre}\\s*=\\s*\\{\\s*\\[`);
  const coincidencia = patron.exec(atributos);
  if (!coincidencia) return null;

  const inicio = coincidencia.index + coincidencia[0].length;
  let i = inicio;
  let profundidad = 1;
  let enCadena: string | null = null;

  while (i < atributos.length && profundidad > 0) {
    const ch = atributos[i];
    if (enCadena) {
      if (ch === '\\') {
        i += 2;
        continue;
      }
      if (ch === enCadena) enCadena = null;
    } else if (ch === '"' || ch === "'" || ch === '`') {
      enCadena = ch;
    } else if (ch === '[') {
      profundidad++;
    } else if (ch === ']') {
      profundidad--;
      if (profundidad === 0) {
        return leerArregloCadenas(atributos.slice(inicio, i));
      }
    }
    i++;
  }
  return null;
}

/** Limpia formato Markdown básico del enunciado de una pregunta para mostrarlo en texto plano. */
function limpiarEnunciado(texto: string): string {
  return texto
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Extrae todas las <Pregunta> válidas de un documento MDX. */
export function extraerPreguntasMdx(
  cuerpo: string,
  meta: { leccion: string; unidad: string; ordenUnidad: number },
): PreguntaExamen[] {
  const preguntas: PreguntaExamen[] = [];
  const patron = /<Pregunta\b([\s\S]*?)>([\s\S]*?)<\/Pregunta>/g;
  let indice = 0;

  for (const coincidencia of cuerpo.matchAll(patron)) {
    const atributos = coincidencia[1] ?? '';
    const enunciado = limpiarEnunciado(coincidencia[2] ?? '');
    const opciones = extraerPropArreglo(atributos, 'opciones');
    const explicacion = extraerPropArreglo(atributos, 'explicacion');
    const correctaMatch = /correcta\s*=\s*\{\s*(\d+)\s*\}/.exec(atributos);
    const correcta = correctaMatch ? Number(correctaMatch[1]) : -1;

    if (
      !enunciado ||
      !opciones ||
      !explicacion ||
      opciones.length < 2 ||
      explicacion.length !== opciones.length ||
      !Number.isInteger(correcta) ||
      correcta < 0 ||
      correcta >= opciones.length
    ) {
      continue;
    }

    indice++;
    preguntas.push({
      id: `${meta.leccion}#p${indice}`,
      leccion: meta.leccion,
      unidad: meta.unidad,
      ordenUnidad: meta.ordenUnidad,
      enunciado,
      opciones,
      correcta,
      explicacion,
    });
  }

  return preguntas;
}

/** Mezcla una lista sin mutar la original usando Fisher-Yates. */
export function barajarPreguntas<T>(lista: readonly T[], aleatorio: () => number = Math.random): T[] {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(aleatorio() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

/** Evalúa un examen respondido, agrupa por unidad y devuelve las preguntas falladas. */
export function calcularResultadosPorUnidad(
  preguntas: readonly PreguntaExamen[],
  seleccionadas: Readonly<Record<string, number>>,
): { aciertos: number; total: number; porUnidad: ResultadoUnidad[]; falladas: PreguntaExamen[] } {
  let aciertos = 0;
  const falladas: PreguntaExamen[] = [];
  const mapaUnidades = new Map<string, ResultadoUnidad>();

  for (const pregunta of preguntas) {
    const elegida = seleccionadas[pregunta.id];
    const correcta = elegida === pregunta.correcta;
    if (correcta) aciertos++;
    else falladas.push(pregunta);

    const existente = mapaUnidades.get(pregunta.leccion) ?? {
      leccion: pregunta.leccion,
      unidad: pregunta.unidad,
      ordenUnidad: pregunta.ordenUnidad,
      aciertos: 0,
      total: 0,
      porcentaje: 0,
    };
    existente.total++;
    if (correcta) existente.aciertos++;
    existente.porcentaje = Math.round((existente.aciertos / existente.total) * 100);
    mapaUnidades.set(pregunta.leccion, existente);
  }

  const porUnidad = [...mapaUnidades.values()].sort(
    (a, b) => a.ordenUnidad - b.ordenUnidad || a.unidad.localeCompare(b.unidad, 'es-MX'),
  );

  return {
    aciertos,
    total: preguntas.length,
    porUnidad,
    falladas,
  };
}

/** Convierte preguntas falladas en tarjetas listas para `registrarTarjetas`, agrupadas por lección. */
export function armarTarjetasDeFalladas(falladas: readonly PreguntaExamen[]): Map<string, ContenidoTarjeta[]> {
  const porLeccion = new Map<string, ContenidoTarjeta[]>();
  for (const pregunta of falladas) {
    const lista = porLeccion.get(pregunta.leccion) ?? [];
    const respuestaCorrecta = pregunta.opciones[pregunta.correcta];
    const detalle = pregunta.explicacion[pregunta.correcta];
    lista.push({
      id: `examen:${pregunta.id}`,
      frente: pregunta.enunciado,
      reverso: `${respuestaCorrecta}. ${detalle}`,
    });
    porLeccion.set(pregunta.leccion, lista);
  }
  return porLeccion;
}

export function formatearTiempo(segundos: number): string {
  const limpio = Math.max(0, Math.floor(segundos));
  const min = Math.floor(limpio / 60);
  const seg = limpio % 60;
  return `${String(min).padStart(2, '0')}:${String(seg).padStart(2, '0')}`;
}
