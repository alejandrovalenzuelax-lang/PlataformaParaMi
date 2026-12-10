import { expect, test } from '@playwright/test';

test('agrupa /materias con bloques 4 y 5 y muestra sus índices con proyecto final', async ({ page }) => {
  await page.goto('/materias/');

  const encabezados = page.locator('main h2');
  await expect(encabezados.nth(0)).toHaveText('Bloque actual');
  await expect(encabezados.nth(3)).toContainText('Bloque 4');
  await expect(encabezados.nth(4)).toContainText('Bloque 5');

  await page.getByRole('link', { name: /FP36\s*Criptografía/ }).click();
  await expect(page.getByRole('heading', { name: 'Criptografía' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Proyecto final' })).toBeVisible();

  await page.goto('/materias/fp38/');
  await expect(
    page.getByRole('heading', { name: 'Derecho informático y regulación ética en el manejo de la información' }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Proyecto final' })).toBeVisible();
});
