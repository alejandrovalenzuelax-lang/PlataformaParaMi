import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('guarda un subrayado y una nota, restaura las marcas y exporta Markdown', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/materias/fp27/01-ejemplo/');
  await page.getByText('Aún no hay notas ni subrayados.').waitFor();

  async function seleccionar(frase: string) {
    await page.locator('[data-lectura] > p').filter({ hasText: frase }).first().evaluate((parrafo, texto) => {
      const nodo = [...parrafo.childNodes].find((nodo) => nodo.nodeType === Node.TEXT_NODE && nodo.textContent?.includes(texto))!;
      const inicio = nodo.textContent!.indexOf(texto);
      const rango = document.createRange();
      rango.setStart(nodo, inicio);
      rango.setEnd(nodo, inicio + texto.length);
      const seleccion = window.getSelection()!;
      seleccion.removeAllRanges();
      seleccion.addRange(rango);
    }, frase);
  }

  await seleccionar('gabinete');
  await page.getByRole('button', { name: 'Subrayar' }).click();
  await expect(page.locator('mark[data-subrayado]')).toHaveText('gabinete');

  await seleccionar('tarjeta válida');
  await page.getByRole('button', { name: 'Nota', exact: true }).click();
  await page.getByLabel('Tu nota').fill('Repasar la tabla de verdad <script>.');
  await page.getByRole('button', { name: 'Guardar nota' }).click();
  await expect(page.getByText('Nota guardada.')).toBeVisible();
  await page.reload();

  await expect(page.locator('mark[data-subrayado]')).toHaveText(['gabinete', 'tarjeta válida']);
  await page.getByRole('link', { name: 'Ver todos los apuntes' }).click();
  await page.getByLabel('Materia').selectOption('FP27');
  await page.getByLabel('Buscar').fill('repasar');
  await expect(page.getByRole('status')).toHaveText('1 apunte');
  await expect(page.getByText('Repasar la tabla de verdad <script>.')).toBeVisible();

  const descarga = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar a Markdown' }).click();
  const archivo = await descarga;
  expect(archivo.suggestedFilename()).toBe('apuntes.md');
  const texto = await readFile((await archivo.path())!, 'utf8');
  expect(texto).toContain('gabinete');
  expect(texto).toContain('Repasar la tabla de verdad \\<script\\>');
});
