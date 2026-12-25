import { expect, test } from '@playwright/test';

test('el índice de materia muestra la acción principal y el inicio de la primera lección sin desplazarse a 375x812', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/materias/fp27/');

  const cta = page.locator('[data-cta-materia]');
  await expect(cta).toBeVisible();
  await expect(cta).toContainText(/^(Empezar|Continuar:)/);

  const primeraLeccion = page.locator('section[aria-labelledby="lecciones"] ul li a').first();
  await expect(primeraLeccion).toBeVisible();

  const cajaCta = await cta.boundingBox();
  const cajaPrimera = await primeraLeccion.boundingBox();
  expect(cajaCta).not.toBeNull();
  expect(cajaPrimera).not.toBeNull();
  expect(cajaCta!.y + cajaCta!.height).toBeLessThanOrEqual(812);
  expect(cajaPrimera!.y).toBeLessThan(812);

  // Presentación, proyecto y temario siguen disponibles y accesibles al expandir
  const presentacion = page.getByText('Presentación, proyecto final y criterios');
  await expect(presentacion).toBeVisible();
  await presentacion.click();
  await expect(page.getByRole('heading', { name: 'Proyecto final' })).toBeVisible();
});
