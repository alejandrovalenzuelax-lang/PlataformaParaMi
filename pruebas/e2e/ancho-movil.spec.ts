import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 375, height: 812 }, reducedMotion: 'reduce' });

const urlLarga = `https://ejemplo.invalid/${'segmento-sin-espacios'.repeat(12)}`;

for (const { ruta, titulo, resumen } of [
  { ruta: '/', titulo: 'section[aria-labelledby=noticias-hoy] li a', resumen: 'section[aria-labelledby=noticias-hoy] li p:last-child' },
  { ruta: '/noticias/', titulo: '[data-titulo-noticia]', resumen: '[data-resumen-noticia]' },
]) {
  test(`una noticia con una URL larga no ensancha ${ruta} en el celular`, async ({ page }) => {
    await page.goto(ruta);
    for (const selector of [titulo, resumen]) {
      const texto = page.locator(selector).filter({ visible: true }).first();
      await expect(texto).toBeVisible();
      await texto.evaluate((elemento, url) => { elemento.textContent = `Article URL: ${url}`; }, urlLarga);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  });
}
