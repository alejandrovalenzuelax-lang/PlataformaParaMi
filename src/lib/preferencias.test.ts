import { expect, test } from 'vitest';
import { aplicarPreferencias, normalizarPreferencias } from './preferencias';

test('normaliza preferencias guardadas, incluso si vienen dañadas', () => {
  expect(normalizarPreferencias({ tema: 'oscuro', reducirMovimiento: true })).toEqual({ tema: 'oscuro', reducirMovimiento: true });
  expect(normalizarPreferencias({ tema: 'morado', reducirMovimiento: 'sí' })).toEqual({ tema: 'sistema', reducirMovimiento: false });
  expect(normalizarPreferencias(null)).toEqual({ tema: 'sistema', reducirMovimiento: false });
});

test('aplica y quita los atributos de <html>', () => {
  const raiz = { dataset: {} as DOMStringMap } as HTMLElement;
  aplicarPreferencias(raiz, { tema: 'claro', reducirMovimiento: true });
  expect(raiz.dataset).toEqual({ tema: 'claro', reducirMovimiento: 'true' });
  aplicarPreferencias(raiz, { tema: 'sistema', reducirMovimiento: false });
  expect(raiz.dataset).toEqual({});
});
