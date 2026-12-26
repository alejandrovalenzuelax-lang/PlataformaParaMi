import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'block' });

test('exporta, borra e importa nota, avance y tarjeta consultable por vencimiento', async ({ page }) => {
  await page.goto('/materias/fp27/01-ejemplo/');
  await page.getByText('Aún no hay notas ni subrayados.').waitFor();
  await page.locator('[data-lectura] > p').filter({ hasText: 'gabinete' }).first().evaluate((parrafo) => {
    const nodo = [...parrafo.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.includes('gabinete'))!;
    const inicio = nodo.textContent!.indexOf('gabinete');
    const rango = document.createRange();
    rango.setStart(nodo, inicio);
    rango.setEnd(nodo, inicio + 'gabinete'.length);
    const seleccion = window.getSelection()!;
    seleccion.removeAllRanges();
    seleccion.addRange(rango);
  });
  await page.getByRole('button', { name: 'Nota', exact: true }).click();
  await page.getByLabel('Tu nota').fill('Repasar la tabla con el respaldo.');
  await page.getByRole('button', { name: 'Guardar nota' }).click();
  await expect(page.getByText('Nota guardada.')).toBeVisible();
  await page.getByRole('heading', { name: 'Fuentes' }).scrollIntoViewIfNeeded();
  await expect(page.getByRole('progressbar', { name: 'Avance de lectura' })).toHaveJSProperty('value', 100);
  await page.goto('/materias/fp27/');
  await expect(page.getByText(/Lectura: 100 %/)).toBeVisible();
  await page.goto('/repasar/');
  await expect(page.getByText('1 tarjeta lista para repasar.')).toBeVisible();

  await page.getByRole('link', { name: 'Ajustes', exact: true }).click();
  const descargaPendiente = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar respaldo' }).click();
  const descarga = await descargaPendiente;
  const archivo = (await descarga.path())!;
  const roto = JSON.parse(await readFile(archivo, 'utf8'));
  roto.datos['plataforma-para-mi-notas'].notas.push({});
  await page.getByLabel('Importar respaldo').setInputFiles({
    name: 'invalido.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(roto)),
  });
  await expect(page.getByRole('status')).toHaveText('El almacén notas no tiene un formato válido.');
  await page.goto('/apuntes/');
  await expect(page.getByText('Repasar la tabla con el respaldo.')).toBeVisible();

  await page.getByRole('link', { name: 'Ajustes', exact: true }).click();
  page.once('dialog', (confirmacion) => confirmacion.accept());
  await page.getByRole('button', { name: 'Borrar todos mis datos' }).click();
  await expect(page.getByRole('status')).toHaveText('Datos borrados.');
  await page.goto('/apuntes/');
  await expect(page.getByText('No hay apuntes para mostrar.')).toBeVisible();
  await page.goto('/materias/fp27/');
  await expect(page.locator('[data-progreso="materias/fp27/01-ejemplo"]')).toContainText('Lectura: 0 %');
  await page.goto('/repasar/');
  await expect(page.getByText('No tienes tarjetas listas para repasar.')).toBeVisible();

  await page.getByRole('link', { name: 'Ajustes', exact: true }).click();
  page.once('dialog', (confirmacion) => confirmacion.accept());
  await expect(page.locator('[data-ajustes]')).toHaveJSProperty('inert', false);
  await page.getByLabel('Importar respaldo').setInputFiles(archivo);
  await expect(page.getByRole('status')).toHaveText(/Respaldo del .* importado/);

  await page.goto('/apuntes/');
  await expect(page.getByText('Repasar la tabla con el respaldo.')).toBeVisible();
  await page.goto('/materias/fp27/');
  await expect(page.getByText(/Lectura: 100 %/)).toBeVisible();
  await page.goto('/repasar/');
  await expect(page.getByText('1 tarjeta lista para repasar.')).toBeVisible();
  await expect(page.getByRole('heading', { name: '¿Cuándo devuelve 1 una AND?' })).toBeVisible();
});

test('recupera el tema oscuro y la reducción de movimiento desde el script del encabezado', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
  await page.goto('/ajustes/');
  await page.getByRole('radio', { name: 'Oscuro', exact: true }).check();
  await page.getByRole('checkbox', { name: 'Reducir movimiento' }).check();
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'oscuro');

  await page.route('**/_astro/**', (ruta) => ruta.request().resourceType() === 'script' ? ruta.abort() : ruta.continue());
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('data-tema', 'oscuro');
  await expect(page.locator('html')).toHaveAttribute('data-reducir-movimiento', 'true');
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark');
});
