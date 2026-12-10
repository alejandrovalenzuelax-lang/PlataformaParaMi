import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';

// Reglas de docs/SEGURIDAD.md para los workflows: cada acción fijada por SHA,
// ningún permiso por omisión y el token fuera de .git/config salvo en noticias.
const carpeta = '.github/workflows';
const workflows = readdirSync(carpeta).filter((nombre) => nombre.endsWith('.yml'));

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

  test('no deja el token en .git/config', () => {
    if (nombre === 'noticias.yml') return; // Necesita el token para publicar; ver A-06.
    const checkouts = texto.match(/uses: actions\/checkout@/g) ?? [];
    const sinCredenciales = texto.match(/persist-credentials: false/g) ?? [];
    expect(sinCredenciales.length).toBe(checkouts.length);
  });
});

test('la imagen de gitleaks va fijada por digest', () => {
  expect(readFileSync(join(carpeta, 'ci.yml'), 'utf8')).toMatch(/gitleaks:v[\d.]+@sha256:[0-9a-f]{64}/);
});
