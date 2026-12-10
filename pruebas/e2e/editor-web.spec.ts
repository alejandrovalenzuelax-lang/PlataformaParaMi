import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// El iframe tiene origen opaco. Solo el servidor de esta prueba se trata como
// público para reproducir el despliegue sin alterar la CSP ni el sandbox.
test.use({ launchOptions: { args: ['--ip-address-space-overrides=127.0.0.1:4321=public'] } });

const encabezados = readFileSync('public/_headers', 'utf8');
const cspGeneral = /^  Content-Security-Policy: (.+)$/m.exec(encabezados)![1];
const cspVista = /^\/vista-previa\.html\r?\n  ! Content-Security-Policy\r?\n  Content-Security-Policy: (.+)$/m.exec(encabezados)![1];

test('ejecuta el código del editor con la CSP y conserva el aislamiento al recargar', async ({ page }) => {
  await page.route('**/*', async (ruta) => {
    if (ruta.request().resourceType() !== 'document') return ruta.continue();
    const { pathname } = new URL(ruta.request().url());
    const respuesta = await ruta.fetch();
    const csp = pathname === '/vista-previa.html' || pathname === '/vista-previa' ? cspVista : cspGeneral;
    await ruta.fulfill({ response: respuesta, headers: { ...respuesta.headers(), 'content-security-policy': csp } });
  });
  await page.goto('/materias/fp26/02-html-semantico-y-accesibilidad/');
  const editor = page.getByRole('region', { name: 'Editor HTML, CSS y JavaScript con vista previa aislada' });
  await editor.scrollIntoViewIfNeeded();
  await expect(editor.getByRole('button', { name: 'Ejecutar vista previa' })).toHaveCount(2);
  await expect(async () => {
    if (!await editor.getByRole('button', { name: 'Recargar vista' }).isVisible()) {
      await editor.getByRole('button', { name: 'Ejecutar vista previa' }).first().click();
    }
    await expect(editor.getByRole('button', { name: 'Recargar vista' })).toBeVisible({ timeout: 500 });
  }).toPass({ timeout: 5_000 });

  const marco = editor.locator('iframe');
  await expect(marco).toHaveAttribute('sandbox', 'allow-scripts');
  const contenido = marco.contentFrame();
  await expect(contenido.getByRole('heading', { name: 'Semántica HTML' })).toBeVisible();

  await editor.getByRole('tab', { name: 'JavaScript' }).click();
  await editor.getByRole('textbox', { name: 'Código JS' }).fill(
    "document.getElementById('salida').textContent = 'Código ejecutado';",
  );
  await expect(contenido.getByText('Código ejecutado')).toBeVisible();

  const error = await contenido.locator('body').evaluate(() => {
    try {
      return window.parent.document.nodeName;
    } catch (error) {
      return (error as DOMException).name;
    }
  });
  expect(error).toBe('SecurityError');

  await editor.getByRole('button', { name: 'Recargar vista' }).click();
  await expect(contenido.getByText('Código ejecutado')).toBeVisible();
});

test('abierta fuera del iframe, la vista previa sigue con origen opaco', async ({ page }) => {
  // La directiva sandbox de su CSP aísla el documento aunque alguien lo abra
  // directo o lo incruste sin el atributo sandbox.
  await page.route('**/vista-previa*', async (ruta) => {
    const respuesta = await ruta.fetch();
    await ruta.fulfill({ response: respuesta, headers: { ...respuesta.headers(), 'content-security-policy': cspVista } });
  });
  await page.goto('/vista-previa.html');
  expect(cspVista).toContain('sandbox allow-scripts');
  expect(await page.evaluate(() => window.origin)).toBe('null');
});
