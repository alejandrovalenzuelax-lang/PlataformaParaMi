import { expect, test } from '@playwright/test';

// No supone cuál lección va primero en el catálogo: toma la que el inicio proponga.
test('el inicio propone la siguiente lección, cuenta la racha y muestra el avance', async ({ page }) => {
  // Un lunes del plan: en fin de semana o en día de repaso, Inicio propone otra cosa.
  await page.clock.setFixedTime(new Date('2026-12-28T18:00:00Z'));
  await page.goto('/');
  const hoy = page.getByRole('region', { name: 'Hoy te toca' });
  await expect(hoy).toContainText('Empieza:');
  await expect(hoy).toContainText('Sin racha todavía');
  await expect(page.getByRole('heading', { name: 'Noticias del día' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Cursos que cierran pronto' })).toBeVisible();

  const propuesta = hoy.getByRole('link').first();
  const titulo = (await propuesta.textContent())!.trim();
  await propuesta.click();
  await expect(page.getByRole('heading', { level: 1, name: titulo })).toBeVisible();

  // Espera a que la lección registre sus tarjetas antes de volver al inicio.
  const tarjetasDeLeccion = await page.locator('[data-tarjetas] [data-frente]').count();
  await expect.poll(() => page.evaluate(async () => {
    // No abrir la base si la app aún no la crea: abrirla aquí la dejaría sin almacenes.
    if (!(await indexedDB.databases()).some(({ name }) => name === 'plataforma-para-mi')) return -1;
    return new Promise<number>((resolve, reject) => {
      const apertura = indexedDB.open('plataforma-para-mi');
      apertura.onerror = reject;
      apertura.onsuccess = () => {
        const base = apertura.result;
        if (!base.objectStoreNames.contains('tarjetas')) { base.close(); resolve(-1); return; }
        const solicitud = base.transaction('tarjetas').objectStore('tarjetas').count();
        solicitud.onsuccess = () => { base.close(); resolve(solicitud.result); };
        solicitud.onerror = reject;
      };
    });
  })).toBe(tarjetasDeLeccion);

  await page.getByRole('link', { name: 'Inicio', exact: true }).click();
  await expect(hoy).toContainText(`Continúa: ${titulo}`);
  await expect(hoy).toContainText('Racha: 1 día');
  const repaso = tarjetasDeLeccion === 0 ? 'No tienes tarjetas por repasar hoy'
    : tarjetasDeLeccion === 1 ? 'Repasar 1 tarjeta de hoy' : `Repasar ${tarjetasDeLeccion} tarjetas de hoy`;
  await expect(hoy.getByRole('link', { name: /tarjeta/ })).toContainText(repaso);
  await expect(page.getByRole('progressbar', { name: /^Lectura de / }).first()).toBeVisible();
});
