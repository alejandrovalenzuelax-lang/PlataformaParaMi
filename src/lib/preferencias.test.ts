import { expect, test } from 'vitest';
import { aplicarPreferencias, normalizarPreferencias } from './preferencias';

test('normaliza preferencias guardadas, incluso si vienen dañadas', () => {
  expect(normalizarPreferencias({ tema: 'oscuro', reducirMovimiento: true, tamanoLetra: 'grande' })).toEqual({ tema: 'oscuro', reducirMovimiento: true, tamanoLetra: 'grande' });
  expect(normalizarPreferencias({ tema: 'morado', reducirMovimiento: 'sí', tamanoLetra: 'enorme' })).toEqual({ tema: 'sistema', reducirMovimiento: false, tamanoLetra: 'normal' });
  expect(normalizarPreferencias(null)).toEqual({ tema: 'sistema', reducirMovimiento: false, tamanoLetra: 'normal' });
});

test('aplica y quita los atributos de <html>', () => {
  const raiz = { dataset: {} as DOMStringMap } as HTMLElement;
  aplicarPreferencias(raiz, { tema: 'claro', reducirMovimiento: true, tamanoLetra: 'muy-grande' });
  expect(raiz.dataset).toEqual({ tema: 'claro', reducirMovimiento: 'true', tamanoLetra: 'muy-grande' });
  aplicarPreferencias(raiz, { tema: 'sistema', reducirMovimiento: false, tamanoLetra: 'normal' });
  expect(raiz.dataset).toEqual({});
});
