import { expect, test } from 'vitest';
import { aplicarPreferencias, normalizarPreferencias } from './preferencias';

test('normaliza preferencias guardadas, incluso si vienen dañadas', () => {
  expect(normalizarPreferencias({ tema: 'oscuro', reducirMovimiento: true, tamanoLetra: 'grande' })).toEqual({ tema: 'oscuro', reducirMovimiento: true, tamanoLetra: 'grande', diasEstudio: [1, 2, 3, 4, 5] });
  expect(normalizarPreferencias({ tema: 'morado', reducirMovimiento: 'sí', tamanoLetra: 'enorme' })).toEqual({ tema: 'sistema', reducirMovimiento: false, tamanoLetra: 'normal', diasEstudio: [1, 2, 3, 4, 5] });
  expect(normalizarPreferencias(null)).toEqual({ tema: 'sistema', reducirMovimiento: false, tamanoLetra: 'normal', diasEstudio: [1, 2, 3, 4, 5] });
});

test('ordena los días de estudio y vuelve a lunes a viernes si no queda ninguno válido', () => {
  expect(normalizarPreferencias({ diasEstudio: [6, 2, 2, 9, '3'] }).diasEstudio).toEqual([2, 6]);
  for (const danado of [[], [0, 8], 'lunes', null]) {
    expect(normalizarPreferencias({ diasEstudio: danado }).diasEstudio).toEqual([1, 2, 3, 4, 5]);
  }
});

test('aplica y quita los atributos de <html>', () => {
  const raiz = { dataset: {} as DOMStringMap } as HTMLElement;
  aplicarPreferencias(raiz, { tema: 'claro', reducirMovimiento: true, tamanoLetra: 'muy-grande' });
  expect(raiz.dataset).toEqual({ tema: 'claro', reducirMovimiento: 'true', tamanoLetra: 'muy-grande' });
  aplicarPreferencias(raiz, { tema: 'sistema', reducirMovimiento: false, tamanoLetra: 'normal' });
  expect(raiz.dataset).toEqual({});
});
