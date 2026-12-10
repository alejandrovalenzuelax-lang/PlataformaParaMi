import { describe, expect, test } from 'vitest';
import { CASOS_CORREO, evaluarAnalisisCorreo } from './logica';

describe('detector-phishing', () => {
  test('todos los casos usan dominios ficticios reservados (.invalid o .example)', () => {
    for (const caso of CASOS_CORREO) {
      const textoCompleto = caso.elementos.map((e) => e.texto).join(' ');
      expect(textoCompleto).not.toMatch(/gmail\.com|paypal|banamex|bbva|santander|amazon|netflix/i);
    }
  });

  test('evalúa aciertos, faltantes y falsos positivos correctamente', () => {
    const phishing = CASOS_CORREO[0];
    const idsReales = phishing.elementos.filter((e) => e.esSenal).map((e) => e.id);
    expect(evaluarAnalisisCorreo(phishing, idsReales)).toMatchObject({
      aciertos: idsReales.length,
      falsosPositivos: 0,
      faltantes: 0,
      perfecto: true,
    });

    const parcial = evaluarAnalisisCorreo(phishing, ['remitente', 'saludo']);
    expect(parcial.aciertos).toBe(1);
    expect(parcial.falsosPositivos).toBe(1);
    expect(parcial.faltantes).toBe(idsReales.length - 1);
    expect(parcial.perfecto).toBe(false);

    const legitimo = CASOS_CORREO[2];
    expect(evaluarAnalisisCorreo(legitimo, [])).toMatchObject({
      aciertos: 0,
      totalSenales: 0,
      falsosPositivos: 0,
      perfecto: true,
    });
  });
});
