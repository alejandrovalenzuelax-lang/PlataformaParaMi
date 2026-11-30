import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { paginasCompiladas } from './paginas-compiladas';

test.describe.configure({ mode: 'parallel' });

const vistas = [
  { nombre: 'móvil', viewport: { width: 320, height: 740 } },
  { nombre: 'escritorio', viewport: { width: 1280, height: 900 } },
] as const;

for (const tema of ['light', 'dark'] as const) {
  for (const { nombre, viewport } of vistas) {
    test.describe(`${tema} · ${nombre}`, () => {
      test.use({ colorScheme: tema, viewport, reducedMotion: 'reduce' });

      for (const url of paginasCompiladas('dist', true)) {
        test(`sin violaciones graves en ${url}`, async ({ page }) => {
          const respuesta = await page.goto(url);
          expect(respuesta?.ok()).toBe(true);
          for (const isla of await page.locator('astro-island[client="visible"]').all()) {
            await isla.scrollIntoViewIfNeeded();
            await expect(isla).not.toHaveAttribute('ssr', '');
          }

          const { violations } = await new AxeBuilder({ page }).analyze();
          const graves = violations
            .filter(({ impact }) => impact === 'serious' || impact === 'critical')
            .map(({ id, impact, helpUrl, nodes }) => ({
              id, impact, helpUrl,
              elementos: nodes.map(({ target, failureSummary }) => ({ target, failureSummary })),
            }));
          expect(graves).toEqual([]);
        });
      }
    });
  }
}
