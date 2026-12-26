import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const csp = /^  Content-Security-Policy: (.+)$/m.exec(readFileSync('public/_headers', 'utf8'))![1];

test('permite estudiar y conservar el avance a 320 px con la política de producción', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });

  await page.route('http://127.0.0.1:4321/**', async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const response = await route.fetch();
    await route.fulfill({ response, headers: { ...response.headers(), 'content-security-policy': csp } });
  });
  await page.route('https://www.youtube-nocookie.com/**', (route) =>
    route.fulfill({ body: '<title>Reproductor</title>', contentType: 'text/html' }),
  );

  await page.goto('/');
  const navegacion = page.getByRole('navigation', { name: 'Principal' });
  await expect(navegacion.getByRole('link')).toHaveCount(7);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Saltar al contenido' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();

  for (const seccion of ['Ruta', 'Noticias', 'Cursos', 'Apuntes', 'Ajustes', 'Materias']) {
    await navegacion.getByRole('link', { name: seccion }).click();
    await expect(navegacion.getByRole('link', { name: seccion })).toHaveAttribute('aria-current', 'page');
    await expect(page.getByRole('heading', { level: 1, name: seccion })).toBeVisible();
  }

  await page.getByRole('link', { name: /Arquitectura de computadoras/ }).click();
  await expect(page.getByRole('heading', { name: 'Temario' })).toBeVisible();
  await page.getByRole('link', { name: 'Una decisión con dos bits' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Una decisión con dos bits' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Contenido de la lección' })).toContainText('Cómo decide una compuerta AND');
  await expect(page.getByRole('table')).toBeVisible();
  await expect(page.locator('iframe')).toHaveCount(0);
  const solicitud = page.waitForRequest((request) => request.url().startsWith('https://www.youtube-nocookie.com/embed/'));
  await page.getByRole('link', { name: /Reproducir video/ }).click();
  expect(new URL((await solicitud).url()).searchParams.get('end')).toBe('85');
  await expect(page.locator('iframe')).toBeVisible();

  await page.getByRole('button', { name: '1', exact: true }).click();
  await expect(page.locator('pregunta-leccion').getByRole('status')).toContainText('Respuesta incorrecta.');
  await page.getByRole('button', { name: '0', exact: true }).click();
  await expect(page.locator('pregunta-leccion').getByRole('status')).toContainText('Correcto.');
  await expect(page.getByRole('link', { name: 'Project 1: Boolean Logic' })).toHaveAttribute('rel', 'noopener noreferrer');

  await page.getByRole('heading', { name: 'Fuentes' }).scrollIntoViewIfNeeded();
  await expect(page.getByRole('progressbar', { name: 'Avance de lectura' })).toHaveJSProperty('value', 100);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  await page.getByRole('link', { name: 'Arquitectura de computadoras', exact: true }).click();
  await expect(page.getByText(/Lectura: 100 %/)).toBeVisible();
});
