import { expect, test } from '@playwright/test';

test('abre el buscador con / y encuentra lecciones y recursos con su materia', async ({ page }) => {
  const bloqueos: string[] = [];
  page.on('console', (mensaje) => {
    if (/Content Security Policy/i.test(mensaje.text())) bloqueos.push(mensaje.text());
  });
  await page.goto('/');
  await page.keyboard.press('/');
  const campo = page.getByRole('searchbox', { name: 'Buscar lecciones y recursos' });
  await expect(campo).toBeFocused();

  await campo.fill('compuerta');
  await expect(page.getByRole('link', { name: 'Una decisión con dos bits' })).toBeVisible();
  await expect(page.getByText('Lección · FP27').first()).toBeVisible();

  await campo.fill('power bi');
  await expect(page.getByRole('link', { name: 'Fundamentos de Power BI' })).toBeVisible();
  await expect(page.getByText('Recurso · FO19').first()).toBeVisible();
  await page.getByRole('link', { name: 'Fundamentos de Power BI' }).click();
  await expect(page).toHaveURL(/\/cursos\/#recurso-santander-power-bi-fundamentals$/);
  expect(bloqueos).toEqual([]);
});
