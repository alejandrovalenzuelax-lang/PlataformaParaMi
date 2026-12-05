export const TAMANO_MAXIMO_CODIGO = 20_000;

export function prepararCodigoVistaPrevia(html: string, css: string, js: string) {
  return {
    html: html.slice(0, TAMANO_MAXIMO_CODIGO),
    css: css.slice(0, TAMANO_MAXIMO_CODIGO),
    js: js.slice(0, TAMANO_MAXIMO_CODIGO),
  };
}
