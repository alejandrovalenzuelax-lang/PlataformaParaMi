import { expect, test } from '@playwright/test';

test('el inicio propone la siguiente lección, cuenta la racha y muestra el avance', async ({ page }) => {
  await page.goto('/');
  const hoy = page.getByRole('region', { name: 'Hoy te toca' });
  await expect(hoy).toContainText('Empieza: Una decisión con dos bits');
  await expect(hoy).toContainText('Sin racha todavía');
  await expect(page.getByRole('heading', { name: 'Noticias del día' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Cursos que cierran pronto' })).toBeVisible();

  await hoy.getByRole('link', { name: 'Una decisión con dos bits' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Una decisión con dos bits' })).toBeVisible();
  // Espera a que la lección registre su tarjeta antes de volver al inicio.
  await expect.poll(() => page.evaluate(async () => {
    // No abrir la base si la app aún no la crea: abrirla aquí la dejaría sin almacenes.
    if (!(await indexedDB.databases()).some(({ name }) => name === 'plataforma-para-mi')) return 0;
    return new Promise<number>((resolve, reject) => {
    const apertura = indexedDB.open('plataforma-para-mi');
    apertura.onerror = reject;
    apertura.onsuccess = () => {
      const base = apertura.result;
      if (!base.objectStoreNames.contains('tarjetas')) { base.close(); resolve(0); return; }
      const solicitud = base.transaction('tarjetas').objectStore('tarjetas').count();
      solicitud.onsuccess = () => { base.close(); resolve(solicitud.result); };
      solicitud.onerror = reject;
    };
    });
  })).toBe(1);

  await page.getByRole('link', { name: 'Inicio', exact: true }).click();
  await expect(hoy).toContainText('Continúa: Una decisión con dos bits');
  await expect(hoy).toContainText('Racha: 1 día');
  await expect(hoy.getByRole('link', { name: /tarjeta/ })).toContainText('Repasar 1 tarjeta de hoy');
  await expect(page.getByRole('progressbar', { name: 'Avance de FP27' })).toBeVisible();
});
