import { describe, expect, it } from 'vitest';
import { calcularSubred } from './logica';

describe('calculadora-subredes / logica', () => {
  it('calcula correctamente una red /24 estándar', () => {
    const res = calcularSubred('192.168.1.42', 24);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.mascara).toBe('255.255.255.0');
    expect(res.red).toBe('192.168.1.0');
    expect(res.difusion).toBe('192.168.1.255');
    expect(res.primerHost).toBe('192.168.1.1');
    expect(res.ultimoHost).toBe('192.168.1.254');
    expect(res.hostsUsables).toBe(254);
  });

  it('calcula correctamente una subred /26', () => {
    const res = calcularSubred('10.0.0.75', 26);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.mascara).toBe('255.255.255.192');
    expect(res.red).toBe('10.0.0.64');
    expect(res.difusion).toBe('10.0.0.127');
    expect(res.hostsUsables).toBe(62);
  });

  it('maneja /32 y rechaza direcciones o prefijos inválidos', () => {
    const host = calcularSubred('192.168.1.10', 32);
    expect(host.ok).toBe(true);
    if (host.ok) {
      expect(host.hostsUsables).toBe(1);
      expect(host.primerHost).toBe('192.168.1.10');
    }

    expect(calcularSubred('999.1.1.1', 24).ok).toBe(false);
    expect(calcularSubred('192.168.1.1', 33).ok).toBe(false);
  });
});
