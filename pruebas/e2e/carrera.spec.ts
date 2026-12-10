import { expect, test } from '@playwright/test';

test('muestra los bloques, el diagrama de seriación interactivo por teclado y temarios propuestos', async ({ page }) => {
  await page.goto('/carrera/');
  await expect(page.getByRole('heading', { name: 'Seriación por bloques' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Bases que complementar desde ahora' })).toBeVisible();

  // Seleccionar FP25 con teclado en el diagrama SVG y comprobar que muestra FP29.
  const nodoFp25 = page.getByRole('button', { name: /FP25/ });
  await nodoFp25.focus();
  await nodoFp25.press('Enter');
  await expect(page.getByText(/Abre o prepara para:.*FP29/)).toBeVisible();

  // Desplegar temario propuesto de una materia futura (FP30).
  const itemFp30 = page.locator('#materia-fp30');
  await itemFp30.locator('summary').click();
  await expect(itemFp30.getByText(/Procesos e hilos/)).toBeVisible();

  // Verificar que existen enlaces hacia /ruta/.
  await expect(page.locator('a[href^="/ruta/"]').first()).toBeVisible();
});
