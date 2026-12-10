import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';

// Reglas de docs/SEGURIDAD.md para los workflows: cada acción fijada por SHA,
// ningún permiso por omisión, el token fuera de .git/config y, en noticias, el
// token de escritura lejos de las dependencias.
const carpeta = '.github/workflows';
const workflows = readdirSync(carpeta).filter((nombre) => nombre.endsWith('.yml'));

/** Separa el archivo en jobs: el texto que va desde `  nombre:` hasta el siguiente job. */
function jobs(texto: string) {
  const bloque = texto.slice(texto.indexOf('\njobs:\n') + 7);
  const partes = bloque.split(/^(?=  [a-z][\w-]*:$)/m);
  return new Map(partes.map((parte) => [parte.slice(2, parte.indexOf(':')), parte]));
}

describe.each(workflows)('%s', (nombre) => {
  const texto = readFileSync(join(carpeta, nombre), 'utf8');

  test('fija cada acción por el SHA de un commit', () => {
    const acciones = [...texto.matchAll(/^\s*(?:- )?uses: (\S+)/gm)].map(([, accion]) => accion);
    expect(acciones.length).toBeGreaterThan(0);
    for (const accion of acciones) expect(accion).toMatch(/@[0-9a-f]{40}$/);
  });

  test('no da permisos por omisión', () => {
    expect(texto).toMatch(/^permissions: \{\}$/m);
  });

  test('no deja el token en .git/config, salvo en el job que publica noticias', () => {
    for (const [job, cuerpo] of jobs(texto)) {
      if (nombre === 'noticias.yml' && job === 'publicar') continue;
      const checkouts = cuerpo.match(/uses: actions\/checkout@/g) ?? [];
      const sinCredenciales = cuerpo.match(/persist-credentials: false/g) ?? [];
      expect(sinCredenciales.length, `${nombre} › ${job}`).toBe(checkouts.length);
    }
  });
});

describe('noticias.yml', () => {
  const porJob = jobs(readFileSync(join(carpeta, 'noticias.yml'), 'utf8'));

  test('solo publicar escribe, y no instala ni corre dependencias', () => {
    const escriben = [...porJob].filter(([, cuerpo]) => /contents: write/.test(cuerpo)).map(([job]) => job);
    expect(escriben).toEqual(['publicar']);
    const publicar = porJob.get('publicar')!;
    expect(publicar).not.toMatch(/\bnpm\b|\bnpx\b|secrets\./);
    expect(publicar).toContain('node scripts/noticias/publicar.ts');
  });

  test('la llave de Gemini solo llega al job de solo lectura', () => {
    expect(porJob.get('recolectar')).toMatch(/contents: read/);
    expect(porJob.get('recolectar')).toContain('secrets.GEMINI_API_KEY');
  });
});

test('la imagen de gitleaks va fijada por digest', () => {
  expect(readFileSync(join(carpeta, 'ci.yml'), 'utf8')).toMatch(/gitleaks:v[\d.]+@sha256:[0-9a-f]{64}/);
});
