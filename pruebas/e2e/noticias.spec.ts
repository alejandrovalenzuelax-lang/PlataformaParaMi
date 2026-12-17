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

test('muestra la imagen de la fuente enlazada a su origen, diferida y con crédito, y la quita si falla', async ({ page }) => {
  const base = { fecha: '2026-11-28T19:00:00Z', categoria: 'mexico-mundo', resumen: 'Resumen.', tambien_en: [], relevancia: 1 };
  const notas = [
    {
      ...base, titulo: 'Nota con imagen', fuente: 'Diario A', url: 'https://example.com/a',
      imagen: { url: 'https://imagenes.example/foto.png', alt: 'Fachada del Senado', credito: 'Diario A' },
    },
    {
      ...base, titulo: 'Nota con imagen rota', fuente: 'Diario B', url: 'https://example.com/b',
      imagen: { url: 'https://imagenes.example/rota.png', alt: 'Imagen rota', credito: 'Diario B' },
    },
    { ...base, titulo: 'Nota sin imagen', fuente: 'Diario C', url: 'https://example.com/c' },
  ];
  const datos = JSON.stringify(notas).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
  const pedidas: { url: string; referer?: string }[] = [];
  await page.route('https://imagenes.example/**', async (ruta) => {
    pedidas.push({ url: ruta.request().url(), referer: ruta.request().headers().referer });
    if (ruta.request().url().endsWith('rota.png')) return ruta.fulfill({ status: 404 });
    return ruta.fulfill({ status: 200, contentType: 'image/png', body: png });
  });
  await page.route('**/noticias/', async (ruta) => {
    const respuesta = await ruta.fetch();
    const html = (await respuesta.text()).replace(/data-lote="[^"]*"/, `data-lote="${datos}"`);
    await ruta.fulfill({ response: respuesta, body: html });
  });

  await page.goto('/noticias/');
  const foto = page.getByRole('img', { name: 'Fachada del Senado' });
  await expect(foto).toBeVisible();
  await expect(foto).toHaveAttribute('src', 'https://imagenes.example/foto.png');
  await expect(foto).toHaveAttribute('loading', 'lazy');
  await expect(foto).toHaveAttribute('width', '640');
  await expect(foto).toHaveAttribute('height', '360');
  await expect(foto).toHaveAttribute('referrerpolicy', 'no-referrer');
  await expect(page.getByText('Imagen: Diario A')).toBeVisible();
  await expect(page.getByRole('img', { name: 'Imagen rota' })).toHaveCount(0);
  await expect(page.getByText('Imagen: Diario B')).toHaveCount(0);
  await expect(page.locator('[data-figura-noticia]')).toHaveCount(1);
  expect(pedidas.every(({ referer }) => !referer)).toBe(true);
  const csp = await page.locator('meta[http-equiv="content-security-policy"]').getAttribute('content');
  expect(csp).toMatch(/img-src 'self' https:/);
});

test('fuera de /noticias la CSP sigue permitiendo solo imágenes propias', async ({ page }) => {
  await page.goto('/');
  const csp = await page.locator('meta[http-equiv="content-security-policy"]').getAttribute('content');
  expect(csp).toMatch(/img-src 'self'(;|$)/);
});
