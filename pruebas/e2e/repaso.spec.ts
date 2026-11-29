import { expect, test } from '@playwright/test';

test('registra el avance, agrega la tarjeta y conserva su próxima fecha después de repasar', async ({ page }) => {
  await page.goto('/materias/fp27/01-ejemplo/');
  await page.getByRole('button', { name: '0', exact: true }).click();
  await expect.poll(() => page.evaluate(() => new Promise<number>((resolve, reject) => {
    const apertura = indexedDB.open('plataforma-para-mi', 2);
    apertura.onerror = reject;
    apertura.onsuccess = () => {
      const base = apertura.result;
      const solicitud = base.transaction('tarjetas').objectStore('tarjetas').count();
      solicitud.onsuccess = () => { base.close(); resolve(solicitud.result); };
      solicitud.onerror = reject;
    };
  }))).toBe(1);
  await page.goto('/repasar/');
  await expect(page.getByText('1 tarjeta lista para repasar.')).toBeVisible();
  await page.getByRole('button', { name: 'Mostrar respuesta' }).click();
  await expect(page.getByText('Cuando las dos entradas valen 1.')).toBeVisible();
  await page.getByRole('button', { name: 'Fácil' }).click();
  await expect(page.getByText('No tienes tarjetas listas para repasar.')).toBeVisible();
  await page.goto('/materias/fp27/01-ejemplo/');
  await page.goto('/repasar/');
  await expect(page.getByText('No tienes tarjetas listas para repasar.')).toBeVisible();

  const datos = await page.evaluate(() => new Promise<{ vista?: boolean; aciertos?: number }>((resolve, reject) => {
    const apertura = indexedDB.open('plataforma-para-mi', 2);
    apertura.onerror = reject;
    apertura.onsuccess = () => {
      const base = apertura.result;
      const tx = base.transaction(['progreso', 'respuestas']);
      const avances = tx.objectStore('progreso').getAll();
      const respuestas = tx.objectStore('respuestas').getAll();
      tx.oncomplete = () => {
        base.close();
        resolve({ vista: avances.result[0]?.vista, aciertos: respuestas.result[0]?.aciertos });
      };
      tx.onerror = reject;
    };
  }));
  expect(datos).toEqual({ vista: true, aciertos: 1 });
});
