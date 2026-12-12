import type { Analisis } from './contraste';

// Reglas de neutralidad de G-44. Las usa el recolector para revisar lo que devuelve
// Gemini antes de publicarlo: si un análisis rompe una regla, el grupo se publica
// solo con "cómo lo cuenta cada fuente". Las mismas reglas van en el prompt.

/** Adjetivos y adverbios que califican en lugar de informar. */
export const valorativos = [
  'escandaloso', 'escandalosa', 'polemico', 'polemica', 'controvertido', 'controvertida',
  'vergonzoso', 'vergonzosa', 'lamentable', 'indignante', 'absurdo', 'absurda', 'ridiculo', 'ridicula',
  'brutal', 'terrible', 'increible', 'impresionante', 'alarmante', 'sorprendente', 'escalofriante',
  'atroz', 'nefasto', 'nefasta', 'desastroso', 'desastrosa', 'catastrofico', 'catastrofica',
  'demoledor', 'demoledora', 'contundente', 'historico', 'historica', 'valiente', 'cobarde',
  'heroico', 'heroica', 'excelente', 'magnifico', 'magnifica', 'acertado', 'acertada', 'errado', 'errada',
  'afortunadamente', 'lamentablemente', 'desgraciadamente', 'tristemente', 'curiosamente',
];

/** Verbos que juzgan al que habla: se usa "dijo", "afirmó", "informó". */
export const verbosCargados = [
  'admitio', 'admitieron', 'admite', 'admiten', 'reconocio', 'reconocieron', 'reconoce', 'reconocen',
  'confeso', 'confesaron', 'confiesa', 'confiesan', 'arremetio', 'arremete', 'se jacto', 'presumio',
  'estallo contra', 'fustigo', 'desmintio', 'nego rotundamente', 'insistio',
];

/** Frases con las que el texto saca su propia conclusión. */
export const conclusiones = [
  'es evidente', 'es claro que', 'queda claro', 'sin duda', 'claramente', 'obviamente', 'lo cierto es',
  'en realidad', 'por fin', 'como era de esperarse', 'demuestra que', 'prueba que', 'la verdad es',
];

/** Preguntas que empujan una respuesta. */
const preguntaDirigida = /^¿\s*(no\b|acaso\b)|\b(verdad|no es asi|cierto)\s*\?$|¿no\?$/;

export type Problema = { regla: string; texto: string };

function normalizar(texto: string) {
  return texto.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ').trim();
}

function tiene(texto: string, frase: string) {
  return ` ${normalizar(texto).replace(/[^\p{L}\p{N}¿?]+/gu, ' ')} `.includes(` ${frase} `);
}

/** Problemas de lenguaje en un texto suelto. */
export function revisarTexto(texto: string): Problema[] {
  const problemas: Problema[] = [];
  for (const palabra of valorativos) if (tiene(texto, palabra)) problemas.push({ regla: 'adjetivo valorativo', texto: palabra });
  for (const verbo of verbosCargados) if (tiene(texto, verbo)) problemas.push({ regla: 'verbo cargado', texto: verbo });
  for (const frase of conclusiones) if (tiene(texto, frase)) problemas.push({ regla: 'conclusión propia', texto: frase });
  if (/https?:\/\/|www\./i.test(texto)) problemas.push({ regla: 'enlace en el texto', texto });
  return problemas;
}



/**
 * Revisa un análisis de Gemini contra las reglas: atribución a fuentes del grupo,
 * estado coherente, espacio proporcional, preguntas abiertas y lenguaje neutro.
 */
export function revisarAnalisis(analisis: Analisis, fuentes: string[]): Problema[] {
  const problemas: Problema[] = [];
  const del_grupo = new Set(fuentes);
  const textos: string[] = [];

  for (const { texto, fuentes: citadas } of analisis.se_sabe) {
    textos.push(texto);
    const distintas = new Set(citadas.filter((fuente) => del_grupo.has(fuente)));
    if (distintas.size < 2 || citadas.some((fuente) => !del_grupo.has(fuente))) {
      problemas.push({ regla: 'qué se sabe sin dos fuentes del grupo', texto });
    }
  }

  for (const { tema, versiones } of analisis.difieren) {
    textos.push(tema, ...versiones.map(({ dice }) => dice));
    const citadas = versiones.map(({ fuente }) => fuente);
    if (new Set(citadas).size < 2 || citadas.some((fuente) => !del_grupo.has(fuente))) {
      problemas.push({ regla: 'diferencia sin atribuir a dos fuentes del grupo', texto: tema });
    }
    const largos = versiones.map(({ dice }) => Array.from(dice).length);
    if (Math.max(...largos) > 2 * Math.min(...largos) + 40) {
      problemas.push({ regla: 'espacio desproporcionado entre versiones', texto: tema });
    }
  }

  for (const { texto, fuente } of analisis.sin_confirmar) {
    textos.push(texto);
    if (!del_grupo.has(fuente)) problemas.push({ regla: 'sin confirmar sin fuente del grupo', texto });
  }

  if (analisis.para_pensar.length < 1 || analisis.para_pensar.length > 2) {
    problemas.push({ regla: 'para pensar debe tener una o dos preguntas', texto: String(analisis.para_pensar.length) });
  }
  for (const pregunta of analisis.para_pensar) {
    textos.push(pregunta);
    const limpia = normalizar(pregunta);
    if (!limpia.startsWith('¿') || !limpia.endsWith('?')) problemas.push({ regla: 'para pensar no es pregunta', texto: pregunta });
    else if (preguntaDirigida.test(limpia)) problemas.push({ regla: 'pregunta que sugiere respuesta', texto: pregunta });
  }

  const { estado } = analisis;
  if (estado === 'una sola fuente' || !estado) problemas.push({ regla: 'estado no válido para varias fuentes', texto: String(estado) });
  if (estado === 'coinciden' && analisis.difieren.length) problemas.push({ regla: 'estado "coinciden" con diferencias', texto: estado });
  if ((estado === 'difieren' || estado === 'se contradicen') && !analisis.difieren.length) {
    problemas.push({ regla: `estado "${estado}" sin diferencias`, texto: estado });
  }

  for (const texto of textos) problemas.push(...revisarTexto(texto));
  return problemas;
}
