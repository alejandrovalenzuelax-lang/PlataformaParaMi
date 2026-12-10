import { expect, test } from '@playwright/test';

test('arma un examen aleatorio, guarda el resultado y manda falladas al repaso', async ({ page }) => {
  await page.goto('/practicar/fp27/');
  await expect(page.getByRole('heading', { name: /Configura tu examen de Arquitectura de computadoras/i })).toBeVisible();

  await page.getByRole('button', { name: '5 preguntas', exact: true }).click();
  await page.getByRole('button', { name: 'Empezar examen' }).click();
  await expect(page.getByText('Pregunta 1 de 5')).toBeVisible();

  // Calificar sin responder todas garantiza preguntas falladas que pasan al repaso.
  await page.getByRole('button', { name: 'Calificar examen' }).click();
  await expect(page.getByRole('heading', { name: 'Resultado del examen' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Resultado por unidad' })).toBeVisible();

  // Verifica que el resultado quedó guardado en IndexedDB.
  await expect.poll(() => page.evaluate(() => new Promise<number>((resolve, reject) => {
    const apertura = indexedDB.open('plataforma-para-mi-examenes');
    apertura.onerror = reject;
    apertura.onsuccess = () => {
      const base = apertura.result;
      const req = base.transaction('examenes').objectStore('examenes').count();
      req.onsuccess = () => { base.close(); resolve(req.result); };
      req.onerror = reject;
    };
  }))).toBe(1);

  // Verifica que las falladas pasaron como tarjetas al repaso espaciado.
  await expect.poll(() => page.evaluate(() => new Promise<number>((resolve, reject) => {
    const apertura = indexedDB.open('plataforma-para-mi');
    apertura.onerror = reject;
    apertura.onsuccess = () => {
      const base = apertura.result;
      const req = base.transaction('tarjetas').objectStore('tarjetas').count();
      req.onsuccess = () => { base.close(); resolve(req.result); };
      req.onerror = reject;
    };
  }))).toBeGreaterThanOrEqual(1);

  // Al recargar, aparece en intentos anteriores.
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Intentos anteriores' })).toBeVisible();
});
