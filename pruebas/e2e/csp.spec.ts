import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { paginasCompiladas } from './paginas-compiladas';

// Recorre cada página compilada con la política de producción (encabezado de
// public/_headers + <meta> con hashes que arma Astro) y falla si el navegador
// bloquea algo: un <script> o <style> en línea sin hash, un atributo style="",
// un recurso de otro origen. Así una isla o un componente nuevo no se rompe
// en silencio al publicarse.
const encabezado = /^  Content-Security-Policy: (.+)$/m.exec(readFileSync('public/_headers', 'utf8'))![1];

for (const url of paginasCompiladas()) {
  test(`la CSP no bloquea nada en ${url}`, async ({ page }) => {
    const bloqueos: string[] = [];
    page.on('console', (mensaje) => {
      if (/Content Security Policy/i.test(mensaje.text())) bloqueos.push(mensaje.text());
    });
    await page.route('http://127.0.0.1:4321/**', async (route) => {
      if (route.request().resourceType() !== 'document') return route.continue();
      const respuesta = await route.fetch();
      await route.fulfill({ response: respuesta, headers: { ...respuesta.headers(), 'content-security-policy': encabezado } });
    });

    await page.goto(url, { waitUntil: 'networkidle' });
    await expect(page.locator('meta[http-equiv="content-security-policy"]')).toHaveCount(1);
    expect(bloqueos).toEqual([]);
  });
}
