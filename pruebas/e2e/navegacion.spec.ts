import { expect, test } from '@playwright/test';

test('permite recorrer las secciones y abrir la lección de ejemplo a 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('/');

  const navegacion = page.getByRole('navigation', { name: 'Principal' });
  await expect(navegacion.getByRole('link')).toHaveCount(6);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Saltar al contenido' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();

  for (const seccion of ['Ruta', 'Noticias', 'Cursos', 'Apuntes', 'Materias']) {
    await navegacion.getByRole('link', { name: seccion }).click();
    await expect(navegacion.getByRole('link', { name: seccion })).toHaveAttribute('aria-current', 'page');
    await expect(page.getByRole('heading', { level: 1, name: seccion })).toBeVisible();
  }

  await page.getByRole('link', { name: /Una decisión con dos bits/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Una decisión con dos bits' })).toBeVisible();
  await expect(page.getByRole('table')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Project 1: Boolean Logic' })).toHaveAttribute(
    'rel',
    'noopener noreferrer',
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
