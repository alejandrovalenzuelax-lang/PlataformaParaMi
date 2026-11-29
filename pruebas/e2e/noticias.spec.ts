import { expect, test } from '@playwright/test';

test('muestra una noticia como texto, cambia de pestaña, guarda y convierte en apunte', async ({ page }) => {
  const nota = {
    titulo: 'Una noticia de IA',
    fuente: 'Fuente de prueba',
    fecha: '2026-11-28T19:00:00Z',
    categoria: 'ia',
    resumen: 'Resumen <strong>como texto</strong>.',
    url: 'https://example.com/noticia',
    tambien_en: [{ fuente: 'Otra fuente', url: 'https://example.com/otra' }],
    relevancia: 1,
  };
  const datos = JSON.stringify([nota]).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  await page.route('**/noticias/', async (ruta) => {
    const respuesta = await ruta.fetch();
    const html = (await respuesta.text()).replace(/data-lote="[^"]*"/, `data-lote="${datos}"`);
    await ruta.fulfill({ response: respuesta, body: html });
  });

  await page.goto('/noticias/');
  const todas = page.getByRole('tab', { name: 'Todas' });
  await todas.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('tab', { name: 'IA', exact: true })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByText(nota.resumen, { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Leer en la fuente' })).toHaveAttribute('href', nota.url);
  await expect(page.getByRole('link', { name: 'Otra fuente' })).toBeVisible();
  await page.getByRole('button', { name: 'Guardar', exact: true }).click();
  await expect(page.getByText('Noticia guardada.')).toBeVisible();
  await page.reload();
  await page.getByRole('tab', { name: 'Guardadas' }).click();
  await expect(page.getByRole('heading', { name: nota.titulo })).toBeVisible();
  await page.getByRole('button', { name: 'Convertir en apunte' }).click();
  await expect(page.getByText('Apunte guardado en este navegador.')).toBeVisible();

  const resumen = await page.evaluate(() => new Promise<string>((resolve, reject) => {
    const apertura = indexedDB.open('plataforma-para-mi-notas', 1);
    apertura.onerror = reject;
    apertura.onsuccess = () => {
      const base = apertura.result;
      const almacen = base.transaction('notas').objectStore('notas');
      const notas = almacen.getAll();
      notas.onsuccess = () => { base.close(); resolve(notas.result[0].ancla.cita); };
      notas.onerror = reject;
    };
  }));
  expect(resumen).toBe(nota.resumen);

  await page.getByRole('button', { name: 'Quitar de guardadas' }).click();
  await expect(page.getByText('Aún no hay noticias guardadas.')).toBeVisible();
});
