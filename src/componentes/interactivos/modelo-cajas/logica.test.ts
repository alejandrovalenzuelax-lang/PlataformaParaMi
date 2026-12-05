import { describe, expect, it } from 'vitest';
import { calcularDimensionesCaja } from './logica';

describe('explorador del modelo de cajas CSS', () => {
  it('suma padding y border al ancho declarado en content-box', () => {
    const res = calcularDimensionesCaja({
      anchoDeclarado: 200,
      padding: 16,
      borde: 4,
      margen: 10,
      boxSizing: 'content-box',
    });
    expect(res).toEqual({
      anchoContenido: 200,
      anchoVisible: 240,
      anchoTotalConMargen: 260,
    });
  });

  it('mantiene el ancho visible igual al declarado en border-box', () => {
    const res = calcularDimensionesCaja({
      anchoDeclarado: 200,
      padding: 16,
      borde: 4,
      margen: 10,
      boxSizing: 'border-box',
    });
    expect(res).toEqual({
      anchoContenido: 160,
      anchoVisible: 200,
      anchoTotalConMargen: 220,
    });
  });
});
