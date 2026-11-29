import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test('avisa el cierre próximo en México y filtra el catálogo con la CSP activa', async ({ page }) => {
  const csp = /^  Content-Security-Policy: (.+)$/m.exec(readFileSync('public/_headers', 'utf8'))![1];
  await page.route('**/cursos/', async (ruta) => {
    const respuesta = await ruta.fetch();
    await ruta.fulfill({ response: respuesta, headers: { ...respuesta.headers(), 'content-security-policy': csp } });
  });
  await page.clock.setFixedTime(new Date('2026-12-01T04:00:00Z'));
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/cursos/');

  await expect(page.getByText('1 recurso cierra en los próximos 14 días.')).toBeVisible();
  await page.getByLabel('Cierra en 14 días o menos').check();
  await expect(page.getByRole('list', { name: 'Catálogo de cursos y becas' }).getByRole('listitem')).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'Beca Santander Manutención Primer Empleo' })).toBeVisible();

  await page.getByRole('button', { name: 'Borrar filtros' }).click();
  await page.getByLabel('Tipo', { exact: true }).selectOption('modulo');
  await page.getByLabel('Buscar').fill('regresion');
  await expect(page.getByRole('status')).toHaveText('2 recursos');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
