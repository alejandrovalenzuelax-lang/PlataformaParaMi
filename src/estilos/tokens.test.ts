import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const leer = (ruta: string) => readFileSync(new URL(ruta, import.meta.url), 'utf8').replaceAll('\r\n', '\n');
const css = leer('./tokens.css');

function bloque(inicio: string) {
  const desde = css.indexOf(inicio);
  expect(desde, inicio).toBeGreaterThan(-1);
  const texto = css.slice(desde, css.indexOf('}', desde));
  return Object.fromEntries([...texto.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, nombre, valor]) => [nombre, valor]));
}

const claro = bloque('@theme {');
const oscuroSistema = bloque(':root:not([data-tema="claro"]) {');
const oscuroManual = bloque(':root[data-tema="oscuro"] {');

function luminancia(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(a: string, b: string) {
  const [mayor, menor] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (mayor + 0.05) / (menor + 0.05);
}

describe('paleta', () => {
  it('el oscuro por sistema y el manual llevan los mismos valores', () => {
    expect(oscuroManual).toEqual(oscuroSistema);
  });

  it('el oscuro redefine todos los colores del claro', () => {
    const nombres = Object.keys(claro).filter((nombre) => nombre.startsWith('color-'));
    expect(nombres.length).toBeGreaterThan(20);
    for (const nombre of nombres) expect(oscuroManual, nombre).toHaveProperty(nombre);
  });

  it.each([['claro', claro], ['oscuro', oscuroManual]] as const)('cumple AA en %s', (_, paleta) => {
    const color = (nombre: string) => paleta[`color-${nombre}`];
    const estados = ['acento', 'exito', 'dominio', 'aviso', 'error', 'info'];
    for (const fondo of ['fondo', 'superficie', 'superficie-alt', 'luz', 'luz-baja']) {
      for (const texto of ['texto', 'secundario', 'texto-tenue', ...estados]) {
        expect(contraste(color(texto), color(fondo)), `${texto} sobre ${fondo}`).toBeGreaterThanOrEqual(4.5);
      }
      expect(contraste(color('borde-fuerte'), color(fondo)), `borde-fuerte sobre ${fondo}`).toBeGreaterThanOrEqual(3);
    }
    for (const estado of estados) {
      expect(contraste(color(estado), color(`${estado}-suave`)), `${estado} sobre su suave`).toBeGreaterThanOrEqual(4.5);
    }
    for (const relleno of ['acento', 'acento-hover']) {
      expect(contraste(color('sobre-acento'), color(relleno)), `sobre-acento en ${relleno}`).toBeGreaterThanOrEqual(4.5);
    }
    for (const marcador of ['amarillo', 'verde', 'azul', 'durazno']) {
      expect(contraste(color('texto'), color(`subrayado-${marcador}`)), marcador).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('theme-color y el manifiesto usan los fondos de la paleta', () => {
    const base = leer('../disenos/Base.astro');
    expect(base).toContain(`(prefers-color-scheme: light)" content="${claro['color-fondo']}"`);
    expect(base).toContain(`(prefers-color-scheme: dark)" content="${oscuroManual['color-fondo']}"`);
    const manifiesto = JSON.parse(leer('../../public/app.webmanifest'));
    expect(manifiesto.background_color).toBe(oscuroManual['color-fondo']);
    expect(manifiesto.theme_color).toBe(oscuroManual['color-fondo']);
  });
});
