import { gzipSync } from 'node:zlib';
import ts from 'typescript';

export const LIMITE_JS_COMPRIMIDO = 150_000;
const origen = 'https://compilacion.invalid';

function leerAtributos(fragmento: string) {
  return Object.fromEntries(
    Array.from(fragmento.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g),
      ([, nombre, dobles, simples, sinComillas]) => [nombre.toLowerCase(), dobles ?? simples ?? sinComillas]),
  );
}

function identificarScripts(html: string) {
  const referencias: string[] = [];
  const enLinea: string[] = [];
  for (const [, atributosScript, contenido, etiqueta, atributos] of html.matchAll(
    /<script\b([^>]*)>([\s\S]*?)<\/script\s*>|<(link|astro-island)\b([^>]*)>/gi,
  )) {
    const campos = leerAtributos(atributosScript ?? atributos);
    if (atributosScript !== undefined) {
      if (campos.type && !/^(module|(?:text|application)\/(?:java|ecma)script)$/i.test(campos.type)) continue;
      if (campos.src) referencias.push(campos.src);
      else if (contenido.trim()) enLinea.push(contenido);
    } else if (etiqueta === 'astro-island') {
      referencias.push(campos['component-url'], campos['renderer-url']);
    } else if (campos.rel === 'modulepreload' || (campos.rel === 'preload' && campos.as === 'script')) {
      referencias.push(campos.href);
    }
  }
  return { referencias, enLinea };
}

function dependenciasLocales(codigo: string) {
  const dependencias: string[] = [];
  const archivo = ts.createSourceFile('modulo.js', codigo, ts.ScriptTarget.Latest, false, ts.ScriptKind.JS);
  function recorrer(nodo: ts.Node) {
    if (ts.isImportDeclaration(nodo) || ts.isExportDeclaration(nodo)) {
      const origenModulo = nodo.moduleSpecifier;
      if (origenModulo && ts.isStringLiteral(origenModulo)) dependencias.push(origenModulo.text);
    }
    if (ts.isCallExpression(nodo) && nodo.expression.kind === ts.SyntaxKind.ImportKeyword) {
      const [destino] = nodo.arguments;
      if (destino && ts.isStringLiteralLike(destino)) dependencias.push(destino.text);
    }
    ts.forEachChild(nodo, recorrer);
  }
  recorrer(archivo);
  return dependencias.filter((destino) => destino.startsWith('./') || destino.startsWith('../') || destino.startsWith('/'));
}

export function medirJavascript(
  html: string,
  ruta: string,
  leerModulo: (ruta: string) => string,
) {
  const { referencias, enLinea } = identificarScripts(html);
  const archivos = new Map<string, number>();
  const visitar = (referencia: string | undefined, base: string) => {
    if (!referencia) return;
    const url = URL.parse(referencia, base);
    if (!url || url.origin !== origen || !/\.(?:m?js)$/.test(url.pathname)) return;
    if (/(?:^|\/)(?:three(?:\.[a-z]+)?|OrbitControls)\.[\w-]+\.js$/.test(url.pathname)) return;
    if (archivos.has(url.pathname)) return;

    const codigo = leerModulo(url.pathname);
    archivos.set(url.pathname, gzipSync(codigo).byteLength);
    for (const dependencia of dependenciasLocales(codigo)) visitar(dependencia, url.href);
  };

  const pagina = new URL(ruta, origen).href;
  for (const referencia of referencias) visitar(referencia, pagina);
  for (const codigo of enLinea) {
    for (const dependencia of dependenciasLocales(codigo)) visitar(dependencia, pagina);
  }

  const bytesEnLinea = enLinea.length ? gzipSync(enLinea.join('\n')).byteLength : 0;
  const bytes = [...archivos.values()].reduce((suma, peso) => suma + peso, bytesEnLinea);
  return { archivos, bytesEnLinea, bytes };
}
