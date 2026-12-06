import { expect, test } from '@playwright/test';

test('muestra la regla de dominio, calendario de 12 semanas y refleja estudio real', async ({ page }) => {
  // Genera actividad real en una lección (avance + pregunta incorrecta + día de estudio).
  await page.goto('/materias/fp27/01-ejemplo/');
  await page.getByRole('button', { name: '1', exact: true }).click();

  await page.goto('/progreso/');
  await expect(page.getByRole('heading', { name: 'Cómo se calcula el dominio' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Calendario de estudio (últimas 12 semanas)' })).toBeVisible();
  await expect(page.getByText(/Estudiaste 1 de los últimos 84 días/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Lo que más te cuesta' })).toBeVisible();
  await expect(page.getByText(/1 fallo en preguntas/)).toBeVisible();
});
