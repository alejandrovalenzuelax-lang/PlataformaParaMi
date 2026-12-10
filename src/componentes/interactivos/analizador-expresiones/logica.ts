export type TipoToken = 'NUMERO' | 'OP' | 'PAREN_IZQ' | 'PAREN_DER' | 'FIN';

export interface Token {
  tipo: TipoToken;
  lexema: string;
  posicion: number;
}

export type NodoAst =
  | { tipo: 'numero'; valor: number; texto: string }
  | { tipo: 'unario'; operador: '-'; operando: NodoAst }
  | { tipo: 'binario'; operador: '+' | '-' | '*' | '/'; izquierdo: NodoAst; derecho: NodoAst };

export interface ResultadoAnalisis {
  tokens: Token[];
  ast: NodoAst | null;
  resultado: number | null;
  notacionPolacaInversa: string;
  error: string | null;
  faseError: 'lexico' | 'sintactico' | 'evaluacion' | null;
}

export interface NodoVisual {
  id: string;
  etiqueta: string;
  subtitulo: string;
  x: number;
  y: number;
  esOperador: boolean;
}

export interface AristaVisual {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface DisposicionArbol {
  nodos: NodoVisual[];
  aristas: AristaVisual[];
  ancho: number;
  alto: number;
}

export const EJEMPLOS_EXPRESIONES = [
  { etiqueta: 'Precedencia: 3 + 4 * 2', expresion: '3 + 4 * 2' },
  { etiqueta: 'Paréntesis: (3 + 4) * 2', expresion: '(3 + 4) * 2' },
  { etiqueta: 'Mixta: 10 - 6 / 2 + 5', expresion: '10 - 6 / 2 + 5' },
  { etiqueta: 'Unario: -(4 + 2) * 3', expresion: '-(4 + 2) * 3' },
  { etiqueta: 'Error sintáctico: 3 + * 2', expresion: '3 + * 2' },
];

export function tokenizar(entrada: string): { tokens: Token[]; error: string | null } {
  const tokens: Token[] = [];
  let i = 0;

  while (i < entrada.length) {
    const ch = entrada[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    if (/[0-9]/.test(ch)) {
      const inicio = i;
      let tienePunto = false;
      while (i < entrada.length && (/[0-9]/.test(entrada[i]) || entrada[i] === '.')) {
        if (entrada[i] === '.') {
          if (tienePunto) {
            return {
              tokens,
              error: `Número mal formado en la posición ${i + 1}: segundo punto decimal.`,
            };
          }
          tienePunto = true;
        }
        i += 1;
      }
      tokens.push({ tipo: 'NUMERO', lexema: entrada.slice(inicio, i), posicion: inicio });
      continue;
    }

    if (ch === '+' || ch === '-' || ch === '*' || ch === '/') {
      tokens.push({ tipo: 'OP', lexema: ch, posicion: i });
      i += 1;
      continue;
    }

    if (ch === '(') {
      tokens.push({ tipo: 'PAREN_IZQ', lexema: '(', posicion: i });
      i += 1;
      continue;
    }

    if (ch === ')') {
      tokens.push({ tipo: 'PAREN_DER', lexema: ')', posicion: i });
      i += 1;
      continue;
    }

    return {
      tokens,
      error: `Carácter no reconocido "${ch}" en la posición ${i + 1}.`,
    };
  }

  tokens.push({ tipo: 'FIN', lexema: 'EOF', posicion: entrada.length });
  return { tokens, error: null };
}

class ParserAritmetico {
  private indice = 0;
  private tokens: Token[];

  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  private actual(): Token {
    return this.tokens[this.indice] ?? { tipo: 'FIN', lexema: 'EOF', posicion: 0 };
  }

  private avanzar(): Token {
    const tok = this.actual();
    if (this.indice < this.tokens.length - 1) this.indice += 1;
    return tok;
  }

  public parsear(): NodoAst {
    const nodo = this.expresion();
    if (this.actual().tipo !== 'FIN') {
      throw new Error(
        `Token inesperado "${this.actual().lexema}" en la posición ${this.actual().posicion + 1}.`,
      );
    }
    return nodo;
  }

  // expresion -> termino (('+' | '-') termino)*
  private expresion(): NodoAst {
    let izquierdo = this.termino();
    while (
      this.actual().tipo === 'OP' &&
      (this.actual().lexema === '+' || this.actual().lexema === '-')
    ) {
      const operador = this.avanzar().lexema as '+' | '-';
      const derecho = this.termino();
      izquierdo = { tipo: 'binario', operador, izquierdo, derecho };
    }
    return izquierdo;
  }

  // termino -> unario (('*' | '/') unario)*
  private termino(): NodoAst {
    let izquierdo = this.unario();
    while (
      this.actual().tipo === 'OP' &&
      (this.actual().lexema === '*' || this.actual().lexema === '/')
    ) {
      const operador = this.avanzar().lexema as '*' | '/';
      const derecho = this.unario();
      izquierdo = { tipo: 'binario', operador, izquierdo, derecho };
    }
    return izquierdo;
  }

  // unario -> '-' unario | primario
  private unario(): NodoAst {
    if (this.actual().tipo === 'OP' && this.actual().lexema === '-') {
      this.avanzar();
      return { tipo: 'unario', operador: '-', operando: this.unario() };
    }
    return this.primario();
  }

  // primario -> NUMERO | '(' expresion ')'
  private primario(): NodoAst {
    const tok = this.actual();
    if (tok.tipo === 'NUMERO') {
      this.avanzar();
      return { tipo: 'numero', valor: Number(tok.lexema), texto: tok.lexema };
    }
    if (tok.tipo === 'PAREN_IZQ') {
      this.avanzar();
      const interno = this.expresion();
      if (this.actual().tipo !== 'PAREN_DER') {
        throw new Error(
          `Se esperaba ")" para cerrar el paréntesis abierto en la posición ${tok.posicion + 1}.`,
        );
      }
      this.avanzar();
      return interno;
    }
    throw new Error(
      `Se esperaba un número o "(" en la posición ${tok.posicion + 1}, pero llegó "${tok.lexema}".`,
    );
  }
}

export function evaluarAst(nodo: NodoAst): number {
  if (nodo.tipo === 'numero') return nodo.valor;
  if (nodo.tipo === 'unario') return -evaluarAst(nodo.operando);

  const izq = evaluarAst(nodo.izquierdo);
  const der = evaluarAst(nodo.derecho);
  if (nodo.operador === '+') return izq + der;
  if (nodo.operador === '-') return izq - der;
  if (nodo.operador === '*') return izq * der;
  if (der === 0) {
    throw new Error('División entre cero no permitida.');
  }
  return izq / der;
}

export function aPostfija(nodo: NodoAst): string {
  if (nodo.tipo === 'numero') return nodo.texto;
  if (nodo.tipo === 'unario') return `${aPostfija(nodo.operando)} neg`;
  return `${aPostfija(nodo.izquierdo)} ${aPostfija(nodo.derecho)} ${nodo.operador}`;
}

export function analizarExpresion(entrada: string): ResultadoAnalisis {
  if (!entrada.trim()) {
    return {
      tokens: [],
      ast: null,
      resultado: null,
      notacionPolacaInversa: '',
      error: 'Escribe una expresión aritmética para analizarla.',
      faseError: 'lexico',
    };
  }

  const { tokens, error: errorLexico } = tokenizar(entrada);
  if (errorLexico) {
    return {
      tokens,
      ast: null,
      resultado: null,
      notacionPolacaInversa: '',
      error: errorLexico,
      faseError: 'lexico',
    };
  }

  let ast: NodoAst;
  try {
    ast = new ParserAritmetico(tokens).parsear();
  } catch (err) {
    return {
      tokens,
      ast: null,
      resultado: null,
      notacionPolacaInversa: '',
      error: err instanceof Error ? err.message : 'Error sintáctico.',
      faseError: 'sintactico',
    };
  }

  try {
    const valor = evaluarAst(ast);
    const redondeado = Math.round(valor * 10_000) / 10_000;
    return {
      tokens,
      ast,
      resultado: redondeado,
      notacionPolacaInversa: aPostfija(ast),
      error: null,
      faseError: null,
    };
  } catch (err) {
    return {
      tokens,
      ast,
      resultado: null,
      notacionPolacaInversa: aPostfija(ast),
      error: err instanceof Error ? err.message : 'Error al evaluar.',
      faseError: 'evaluacion',
    };
  }
}

export function disponerArbolSvg(raiz: NodoAst): DisposicionArbol {
  const nodos: NodoVisual[] = [];
  const aristas: AristaVisual[] = [];
  let contadorX = 0;
  let maxNivel = 0;
  let seq = 0;

  const pasoX = 56;
  const pasoY = 64;
  const margenX = 36;
  const margenY = 34;

  function recorrer(nodo: NodoAst, nivel: number): { id: string; x: number; y: number } {
    maxNivel = Math.max(maxNivel, nivel);
    const id = `n-${seq++}`;
    const y = margenY + nivel * pasoY;

    if (nodo.tipo === 'numero') {
      const x = margenX + contadorX * pasoX;
      contadorX += 1;
      nodos.push({
        id,
        etiqueta: nodo.texto,
        subtitulo: 'NUM',
        x,
        y,
        esOperador: false,
      });
      return { id, x, y };
    }

    if (nodo.tipo === 'unario') {
      const hijo = recorrer(nodo.operando, nivel + 1);
      const x = hijo.x;
      nodos.push({
        id,
        etiqueta: 'neg',
        subtitulo: 'UNARIO',
        x,
        y,
        esOperador: true,
      });
      aristas.push({ id: `${id}-${hijo.id}`, x1: x, y1: y, x2: hijo.x, y2: hijo.y });
      return { id, x, y };
    }

    const izq = recorrer(nodo.izquierdo, nivel + 1);
    const der = recorrer(nodo.derecho, nivel + 1);
    const x = (izq.x + der.x) / 2;
    nodos.push({
      id,
      etiqueta: nodo.operador,
      subtitulo: 'OP',
      x,
      y,
      esOperador: true,
    });
    aristas.push({ id: `${id}-${izq.id}`, x1: x, y1: y, x2: izq.x, y2: izq.y });
    aristas.push({ id: `${id}-${der.id}`, x1: x, y1: y, x2: der.x, y2: der.y });
    return { id, x, y };
  }

  recorrer(raiz, 0);

  return {
    nodos,
    aristas,
    ancho: Math.max(240, margenX * 2 + Math.max(1, contadorX - 1) * pasoX),
    alto: margenY * 2 + maxNivel * pasoY + 12,
  };
}
