import { mkdtemp, mkdir, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { revisarLotes, sincronizarLotes, TAMANO_MAXIMO } from './publicar.ts';

const lote = JSON.stringify({ noticias: [] });
let raiz: string;
let origen: string;
let destino: string;

beforeEach(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'lotes-'));
  origen = join(raiz, 'artefacto');
  destino = join(raiz, 'noticias');
  await mkdir(origen);
  await mkdir(destino);
});

afterEach(() => rm(raiz, { recursive: true, force: true }));

describe('revisarLotes', () => {
  test('acepta lotes con nombre de fecha y forma correcta', async () => {
    await writeFile(join(origen, '2026-12-08.json'), lote);
    await writeFile(join(origen, '2026-12-09.json'), lote);
    expect(await revisarLotes(origen)).toEqual(['2026-12-08.json', '2026-12-09.json']);
  });

  test('rechaza un artefacto vacío', async () => {
    await expect(revisarLotes(origen)).rejects.toThrow('no trae lotes');
  });

  test.each(['otro.json', '.gitkeep', '2026-12-09.json.sh', 'x2026-12-09.json'])(
    'rechaza el nombre %s',
    async (nombre) => {
      await writeFile(join(origen, nombre), lote);
      await expect(revisarLotes(origen)).rejects.toThrow('no permitido');
    },
  );

  test('rechaza carpetas con nombre de lote', async () => {
    await mkdir(join(origen, '2026-12-09.json'));
    await expect(revisarLotes(origen)).rejects.toThrow('no es un archivo normal');
  });

  test('rechaza enlaces simbólicos', async (contexto) => {
    await writeFile(join(raiz, 'fuera.json'), lote);
    try {
      await symlink(join(raiz, 'fuera.json'), join(origen, '2026-12-09.json'));
    } catch {
      contexto.skip(); // Windows sin permiso para crear enlaces.
    }
    await expect(revisarLotes(origen)).rejects.toThrow('no es un archivo normal');
  });

  test('rechaza JSON inválido, forma incorrecta y archivos enormes', async () => {
    await writeFile(join(origen, '2026-12-09.json'), '{');
    await expect(revisarLotes(origen)).rejects.toThrow('no es JSON válido');
    await writeFile(join(origen, '2026-12-09.json'), JSON.stringify({ otra: [] }));
    await expect(revisarLotes(origen)).rejects.toThrow('forma');
    await writeFile(join(origen, '2026-12-09.json'), ' '.repeat(TAMANO_MAXIMO + 1));
    await expect(revisarLotes(origen)).rejects.toThrow('pasa de');
  });
});

describe('sincronizarLotes', () => {
  test('copia los lotes, borra los retirados y respeta los demás archivos', async () => {
    await writeFile(join(destino, '.gitkeep'), '');
    await writeFile(join(destino, '2026-11-01.json'), lote);
    await writeFile(join(destino, '2026-12-08.json'), JSON.stringify({ noticias: [1] }));
    await writeFile(join(origen, '2026-12-08.json'), lote);
    await writeFile(join(origen, '2026-12-09.json'), lote);

    expect(await sincronizarLotes(origen, destino)).toEqual(['2026-12-08.json', '2026-12-09.json']);
    expect((await readdir(destino)).sort()).toEqual(['.gitkeep', '2026-12-08.json', '2026-12-09.json']);
  });

  test('no toca el destino si el artefacto no pasa la revisión', async () => {
    await writeFile(join(destino, '2026-12-08.json'), lote);
    await writeFile(join(origen, 'malo.txt'), 'x');
    await expect(sincronizarLotes(origen, destino)).rejects.toThrow();
    expect(await readdir(destino)).toEqual(['2026-12-08.json']);
  });
});
