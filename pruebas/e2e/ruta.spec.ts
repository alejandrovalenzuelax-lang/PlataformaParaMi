import { expect, test } from '@playwright/test';

test('muestra los cuatro caminos y abre una lección de seguridad con su siguiente', async ({ page }) => {
  await page.goto('/ruta/');
  for (const camino of ['Fundamentos', 'Fullstack', 'Machine Learning', 'Ciberseguridad']) {
    await expect(page.getByRole('heading', { level: 2, name: camino })).toBeVisible();
  }

  const seguridad = page.locator('#seguridad');
  await expect(seguridad.getByText('Avance: 0 %').first()).toBeVisible();
  await seguridad.getByRole('link', { name: 'Pensar como atacante, actuar con permiso' }).click();

  await expect(page.getByRole('heading', { level: 1, name: 'Pensar como atacante, actuar con permiso' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Contenido de la lección' })).toContainText('Modelar amenazas en cuatro preguntas');
  await page.getByRole('link', { name: /Tu primera línea de defensa eres tú/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Tu primera línea de defensa eres tú' })).toBeVisible();

  await page.getByRole('link', { name: 'Ciberseguridad', exact: true }).click();
  await expect(page).toHaveURL(/\/ruta\/#seguridad$/);
});
