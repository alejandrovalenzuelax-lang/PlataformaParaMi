import { expect, it } from 'vitest';
import { prepararCodigoVistaPrevia, TAMANO_MAXIMO_CODIGO } from './vista-previa';

it('envía texto literal en cada campo y limita su longitud', () => {
  const html = '<p>Hola</p>';
  const js = 'console.log("hola");';
  const css = ' '.repeat(TAMANO_MAXIMO_CODIGO + 1);
  expect(prepararCodigoVistaPrevia(html, css, js)).toEqual({
    html,
    css: css.slice(0, TAMANO_MAXIMO_CODIGO),
    js,
  });
});
