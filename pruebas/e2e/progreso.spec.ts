import { expect, test } from '@playwright/test';

test('muestra la regla de dominio, calendario de 12 semanas y refleja estudio real', async ({ page }) => {
  // Genera actividad real en una lección (avance + pregunta incorrecta + día de estudio).
  await page.goto('/materias/fp27/01-ejemplo/');
  await page.getByRole('button', { name: '1', exact: true }).click();
  await expect(page.getByRole('status').first()).toContainText('Respuesta incorrecta');
  // Espera a que la respuesta quede guardada antes de salir de la lección.
  await expect.poll(() => page.evaluate(async () => {
    if (!(await indexedDB.databases()).some(({ name }) => name === 'plataforma-para-mi')) return 0;
    return new Promise<number>((resolve, reject) => {
      const apertura = indexedDB.open('plataforma-para-mi');
      apertura.onerror = reject;
      apertura.onsuccess = () => {
        const base = apertura.result;
        if (!base.objectStoreNames.contains('respuestas')) { base.close(); resolve(0); return; }
        const solicitud = base.transaction('respuestas').objectStore('respuestas').count();
        solicitud.onsuccess = () => { base.close(); resolve(solicitud.result); };
        solicitud.onerror = reject;
      };
    });
  })).toBe(1);

  await page.goto('/progreso/');
  await expect(page.getByRole('heading', { name: 'Cómo se calcula el dominio' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Calendario de estudio (últimas 12 semanas)' })).toBeVisible();
  await expect(page.getByText(/Estudiaste 1 de los últimos 84 días/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Lo que más te cuesta' })).toBeVisible();
  await expect(page.getByText(/1 fallo en preguntas/)).toBeVisible();
});
