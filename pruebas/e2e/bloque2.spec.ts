import { expect, test } from '@playwright/test';

test('agrupa /materias por bloque con el actual primero y muestra índices del bloque 2', async ({ page }) => {
  await page.goto('/materias/');
  const encabezados = page.locator('main h2');
  await expect(encabezados.nth(0)).toHaveText('Bloque actual');
  await expect(encabezados.nth(1)).toHaveText('Bloque 2 (adelanto)');

  await page.getByRole('link', { name: /FA06\s*Testing/ }).click();
  await expect(page.getByRole('heading', { name: 'Testing' })).toBeVisible();
  await expect(page.getByText(/Particiones de equivalencia/i).first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Proyecto final' })).toBeVisible();

  await page.goto('/materias/fp32/');
  await expect(page.getByRole('heading', { name: 'Modelado y simulación de bases de datos' })).toBeVisible();
  await expect(page.getByText(/1FN, 2FN, 3FN/i).first()).toBeVisible();
});
