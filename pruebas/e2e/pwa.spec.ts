import { expect, test } from '@playwright/test';

test('ofrece instalación, abre sin red una lección ya cargada y muestra el aviso', async ({ context, page }) => {
  const leccion = '/materias/fp27/01-ejemplo/';
  await page.goto(leccion);
  await expect(page.locator('head link[rel=manifest]')).toHaveAttribute('href', '/app.webmanifest');
  const manifiesto = await (await page.request.get('/app.webmanifest')).json();
  expect(manifiesto.display).toBe('standalone');
  expect(manifiesto.icons.map(({ sizes }: { sizes: string }) => sizes)).toEqual(['192x192', '512x512']);
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));

  await expect.poll(() => page.evaluate((ruta) => caches.match(ruta).then(Boolean), leccion)).toBe(true);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Una decisión con dos bits' })).toBeVisible();
  await expect(page.getByText('Sin conexión', { exact: true })).toBeVisible();

  const icono = await page.evaluate(async () => {
    const imagen = new Image();
    imagen.src = '/iconos/pwa-192.png';
    await imagen.decode();
    return imagen.naturalWidth;
  });
  expect(icono).toBe(192);

  await page.goto('/materias/fp27/leccion-sin-abrir/');
  await expect(page.getByRole('heading', { name: 'Sin conexión' })).toBeVisible();
});
