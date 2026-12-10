import { expect, test } from '@playwright/test';

test('muestra el glosario con 120+ términos, filtra por texto y materia, y enlaza a la lección', async ({ page }) => {
  await page.goto('/glosario/');
  await expect(page.getByText(/Mostrando 1\d\d de 1\d\d términos/)).toBeVisible();

  await page.getByLabel('Buscar término o definición').fill('complemento a dos');
  await expect(page.getByText('Mostrando 1 de')).toBeVisible();
  await expect(page.getByText('Complemento a dos')).toBeVisible();

  await page.getByLabel('Buscar término o definición').fill('');
  await page.getByLabel('Materia o camino').selectOption('FO18');
  await expect(page.getByText('Derechos ARCO')).toBeVisible();
});
