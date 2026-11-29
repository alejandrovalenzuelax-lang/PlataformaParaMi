import { expect, test } from '@playwright/test';

test('FO19 ofrece ocho lecciones y permite comparar el censo con el teclado', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/materias/fo19/');
  const lecciones = page.getByRole('region', { name: 'Lecciones' });
  await expect(lecciones.getByRole('listitem')).toHaveCount(8);
  await lecciones.getByRole('link', { name: 'Encontrar patrones en los datos' }).click();

  const tablero = page.getByRole('region', { name: 'Tablero censal de Aguascalientes' });
  await tablero.scrollIntoViewIfNeeded();
  await expect(tablero).toHaveAttribute('data-movimiento-reducido', 'true');
  await expect(tablero.getByRole('status')).toContainText(/1.425.607/);
  await expect(tablero.getByRole('listitem')).toHaveCount(11);

  const indicador = tablero.getByRole('combobox', { name: 'Indicador' });
  await indicador.focus();
  await page.keyboard.press('End');
  await expect(indicador).toHaveValue('habitantesPorVivienda');
  await expect(tablero.getByRole('status')).toContainText(/3[.,]69/);

  await page.keyboard.press('Tab');
  const municipio = tablero.getByRole('combobox', { name: 'Municipio' });
  await expect(municipio).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(tablero.getByRole('listitem')).toHaveCount(1);
  await expect(tablero.getByRole('status')).toContainText(/3[.,]56/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('valida el flujo ETL al arrastrar y al seleccionar con el teclado', async ({ page }) => {
  await page.goto('/materias/fo19/04-etl/');
  const actividad = page.getByRole('region', { name: 'Ordena el flujo ETL' });
  await actividad.scrollIntoViewIfNeeded();
  const comprobar = actividad.getByRole('button', { name: 'Comprobar' });
  await expect(async () => {
    await comprobar.click();
    await expect(actividad.getByRole('status')).toHaveText('0 de 3 correctas.', { timeout: 500 });
  }).toPass({ timeout: 5_000 });

  const extraer = actividad.getByRole('combobox', { name: 'Extraer' });
  await actividad.getByRole('listitem').filter({ hasText: 'Guardar el ZIP' }).dragTo(extraer);
  await expect(extraer).toHaveValue('zip');

  await extraer.focus();
  await page.keyboard.press('Tab');
  await expect(actividad.getByRole('combobox', { name: 'Transformar' })).toBeFocused();
  await page.keyboard.press('End');
  await page.keyboard.press('Tab');
  await expect(actividad.getByRole('combobox', { name: 'Cargar' })).toBeFocused();
  await page.keyboard.press('Home');
  await page.keyboard.press('ArrowDown');
  await comprobar.click();
  await expect(actividad.getByRole('status')).toHaveText('3 de 3 correctas.');
});
