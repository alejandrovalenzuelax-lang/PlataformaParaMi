import { expect, test } from '@playwright/test';

test('guarda la lista de verificación de un proyecto puente en IndexedDB', async ({ page }) => {
  await page.goto('/ruta/proyectos/sitios-para-negocios/');
  await expect(page.locator('[data-lista-proyecto="listo"]')).toBeVisible();

  const paso1 = page.getByLabel(/1\. Definir alcance y contenido/);
  const paso2 = page.getByLabel(/2\. Bocetar versión móvil y escritorio/);

  await paso1.check();
  await paso2.check();
  await expect(page.getByText('2 de 6 (33 %)')).toBeVisible();
  await expect(page.getByText('Avance guardado en este navegador.')).toBeVisible();

  // Al recargar la página, los pasos marcados siguen guardados en IndexedDB.
  await page.reload();
  await expect(page.locator('[data-lista-proyecto="listo"]')).toBeVisible();
  await expect(page.getByLabel(/1\. Definir alcance y contenido/)).toBeChecked();
  await expect(page.getByLabel(/2\. Bocetar versión móvil y escritorio/)).toBeChecked();
  await expect(page.getByText('2 de 6 (33 %)')).toBeVisible();
});
