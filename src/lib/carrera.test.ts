import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  enlazarBaseConRuta,
  leerMapaCarrera,
  leerTemarioIndividual,
  leerTemariosBloque,
} from './carrera';

const rutaTemarios = resolve(process.cwd(), 'docs/temarios');
const mapaMd = readFileSync(resolve(rutaTemarios, 'MAPA.md'), 'utf8');
const fp27Md = readFileSync(resolve(rutaTemarios, 'FP27.md'), 'utf8');
const bloque2Md = readFileSync(resolve(rutaTemarios, 'BLOQUE-2.md'), 'utf8');

describe('carrera (parseo en tiempo de compilación de docs/temarios/)', () => {
  test('lee aprobadas, 5 bloques, aristas de seriación y 9 bases desde MAPA.md', () => {
    const mapa = leerMapaCarrera(mapaMd);
    expect(mapa.aprobadas).toHaveLength(2);
    expect(mapa.bloques).toHaveLength(5);
    expect(mapa.bloques[0].titulo).toBe('Bloque actual');
    expect(mapa.bloques[0].materias.map((m) => m.clave)).toEqual(['FA05', 'FO18', 'FO19', 'FP25', 'FP26', 'FP27']);

    // Seriación estricta conocida: FP26 -> FP31, FP26 -> FP32, FP32 -> FP34, FP25 -> FP29.
    const estrictas = mapa.aristas.filter((a) => a.estricta).map((a) => `${a.desde}->${a.hacia}`);
    expect(estrictas).toContain('FP26->FP31');
    expect(estrictas).toContain('FP26->FP32');
    expect(estrictas).toContain('FP32->FP34');
    expect(estrictas).toContain('FP25->FP29');

    expect(mapa.bases).toHaveLength(9);
    expect(mapa.observaciones.length).toBeGreaterThanOrEqual(3);
  });

  test('lee unidades y proyecto de un temario individual (FP27.md)', () => {
    const fp27 = leerTemarioIndividual('FP27', fp27Md);
    expect(fp27.clave).toBe('FP27');
    expect(fp27.unidades).toHaveLength(8);
    expect(fp27.unidades[0].unidad).toBe('Información en bits');
    expect(fp27.proyecto).toContain('nand2tetris');
  });

  test('lee todas las materias de un archivo de bloque (BLOQUE-2.md)', () => {
    const bloque2 = leerTemariosBloque(bloque2Md);
    expect(bloque2.map((m) => m.clave)).toEqual(['FA06', 'FP28', 'FP29', 'FP30', 'FP31', 'FP32']);
    const fp30 = bloque2.find((m) => m.clave === 'FP30')!;
    expect(fp30.unidades.length).toBeGreaterThanOrEqual(5);
    expect(fp30.basesAntes).toContain('FP27');
  });

  test('enlaza bases con lecciones publicadas de la ruta o con su camino de respaldo', () => {
    const enlaces = enlazarBaseConRuta('Terminal de Linux y Git', [
      { id: 'fundamentos/01-la-terminal', titulo: 'La terminal' },
    ]);
    expect(enlaces[0]).toEqual({ texto: 'La terminal', href: '/ruta/fundamentos/01-la-terminal/' });
    expect(enlaces[1].href).toBe('/ruta/#fundamentos');
  });
});
