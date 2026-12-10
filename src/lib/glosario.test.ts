import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, test } from 'vitest';
import { agruparPorLetra, etiquetaGrupo, filtrarGlosario } from './glosario';
import type { EntradaGlosario } from './glosario';

const rutaJson = resolve(process.cwd(), 'src/content/glosario.json');

describe('glosario', () => {
  test('tiene al menos 120 términos únicos y cada enlace apunta a una lección real', () => {
    const entradas = JSON.parse(readFileSync(rutaJson, 'utf8')) as EntradaGlosario[];
    expect(entradas.length).toBeGreaterThanOrEqual(120);

    const ids = new Set<string>();
    const terminos = new Set<string>();
    for (const item of entradas) {
      expect(ids.has(item.id)).toBe(false);
      expect(terminos.has(item.termino.toLowerCase())).toBe(false);
      ids.add(item.id);
      terminos.add(item.termino.toLowerCase());
      expect(item.definicion.length).toBeGreaterThanOrEqual(15);

      // Comprueba que /materias/.../ o /ruta/.../ existe en src/content/*.mdx
      const limpio = item.leccion.replace(/^\/|\/$/g, '');
      const archivo = resolve(process.cwd(), 'src/content', `${limpio}.mdx`);
      expect(existsSync(archivo), `No existe la lección ${item.leccion} para ${item.termino}`).toBe(true);
    }
  });

  test('filtra sin distinguir acentos ni mayúsculas y agrupa por letra', () => {
    const muestra: EntradaGlosario[] = [
      { id: 'alu', termino: 'ALU', definicion: 'Unidad aritmético-lógica del CPU.', materia: 'FP27', leccion: '/materias/fp27/04-aritmetica-y-alu/' },
      { id: 'cache', termino: 'Caché', definicion: 'Memoria rápida cercana al procesador.', materia: 'FP27', leccion: '/materias/fp27/08-jerarquia-de-memoria/' },
      { id: 'etl', termino: 'ETL', definicion: 'Extraer, transformar y cargar datos.', materia: 'FO19', leccion: '/materias/fo19/04-etl/' },
    ];

    expect(etiquetaGrupo(muestra[0])).toBe('FP27');
    expect(filtrarGlosario(muestra, 'cache', 'todos').map((e) => e.id)).toEqual(['cache']);
    expect(filtrarGlosario(muestra, '', 'FO19').map((e) => e.id)).toEqual(['etl']);
    expect(agruparPorLetra(muestra).map((g) => g.letra)).toEqual(['A', 'C', 'E']);
  });
});
