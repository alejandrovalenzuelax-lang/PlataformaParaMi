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
    {
      ...base, titulo: 'Nota con imagen más abajo', fuente: 'Diario D', url: 'https://example.com/d',
      imagen: { url: 'https://imagenes.example/abajo.png', alt: 'Plaza principal', credito: 'Diario D' },
    },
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
  // La primera imagen está en la primera pantalla: se pide ya y con prioridad; las demás, diferidas.
  await expect(foto).toHaveAttribute('loading', 'eager');
  await expect(foto).toHaveAttribute('fetchpriority', 'high');
  await expect(foto).toHaveAttribute('width', '640');
  await expect(foto).toHaveAttribute('height', '360');
  await expect(foto).toHaveAttribute('referrerpolicy', 'no-referrer');
  await expect(page.getByText('Imagen: Diario A')).toBeVisible();
  const rota = page.getByRole('img', { name: 'Imagen rota' });
  // Puede haberse quitado ya: sin límite, la espera agotaría el tiempo de toda la prueba.
  await rota.scrollIntoViewIfNeeded({ timeout: 1_000 }).catch(() => {});
  await expect(rota).toHaveCount(0);
  const abajo = page.getByRole('img', { name: 'Plaza principal' });
  await expect(abajo).toHaveAttribute('loading', 'lazy');
  await abajo.scrollIntoViewIfNeeded();
  await expect(abajo).toHaveAttribute('src', 'https://imagenes.example/abajo.png');
  await expect(page.getByText('Imagen: Diario B')).toHaveCount(0);
  await expect(page.locator('[data-figura-noticia]')).toHaveCount(2);
  expect(pedidas.every(({ referer }) => !referer)).toBe(true);
  const csp = await page.locator('meta[http-equiv="content-security-policy"]').getAttribute('content');
  expect(csp).toMatch(/img-src 'self' https:/);
});

test('fuera de /noticias la CSP sigue permitiendo solo imágenes propias', async ({ page }) => {
  await page.goto('/');
  const csp = await page.locator('meta[http-equiv="content-security-policy"]').getAttribute('content');
  expect(csp).toMatch(/img-src 'self'(;|$)/);
});

test('muestra el contraste de fuentes con etiqueta neutra, secciones atribuidas, "Para pensar" plegable y filtro', async ({ page }) => {
  const base = { fecha: '2026-11-28T19:00:00Z', categoria: 'mexico-mundo', tambien_en: [], relevancia: 1 };
  const notas = [
    {
      ...base, titulo: 'Sismo en Oaxaca', fuente: 'Diario A', url: 'https://example.com/sismo-a', resumen: 'Resumen del sismo.',
      tambien_en: [{ fuente: 'Diario B', url: 'https://example.com/sismo-b' }],
      contraste: {
        estado: 'se contradicen',
        se_sabe: [{ texto: 'Hubo un sismo cerca de Juchitán.', fuentes: ['Diario A', 'Diario B'] }],
        difieren: [{ tema: 'Magnitud', versiones: [{ fuente: 'Diario A', dice: 'Dijo 6.1.' }, { fuente: 'Diario B', dice: 'Dijo 5.8.' }] }],
        sin_confirmar: [{ texto: 'Grietas en 12 viviendas.', fuente: 'Diario B' }],
        para_pensar: ['¿Qué registro oficial permitiría comparar las magnitudes?'],
        como_lo_cuenta: [
          { fuente: 'Diario A', url: 'https://example.com/sismo-a', titulo: 'Sismo de 6.1 sin daños' },
          { fuente: 'Diario B', url: 'https://example.com/sismo-b', titulo: 'Sismo de 5.8 con daños' },
        ],
      },
    },
    {
      ...base, titulo: 'Becas de la UNAM', fuente: 'Diario A', url: 'https://example.com/unam', resumen: 'Convocatoria abierta.',
      categoria: 'mexico-latam',
      contraste: {
        estado: 'una sola fuente', se_sabe: [], difieren: [], sin_confirmar: [], para_pensar: [],
        como_lo_cuenta: [{ fuente: 'Diario A', url: 'https://example.com/unam', titulo: 'Becas de la UNAM' }],
      },
    },
  ];
  const datos = JSON.stringify(notas).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  await page.route('**/noticias/', async (ruta) => {
    const respuesta = await ruta.fetch();
    const html = (await respuesta.text()).replace(/data-lote="[^"]*"/, `data-lote="${datos}"`);
    await ruta.fulfill({ response: respuesta, body: html });
  });

  await page.goto('/noticias/');
  const sismo = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'Sismo en Oaxaca' }) });
  await expect(sismo.getByText('Las fuentes se contradicen')).toBeVisible();
  // El contraste va plegado para no alargar la portada; al abrirlo está completo.
  await expect(sismo.getByRole('heading', { name: 'Qué se sabe' })).toBeHidden();
  await sismo.getByText('Comparar 2 fuentes').click();
  await expect(sismo.getByRole('heading', { name: 'Qué se sabe' })).toBeVisible();
  await expect(sismo.getByText('Según Diario A y Diario B.')).toBeVisible();
  await expect(sismo.getByRole('heading', { name: 'En qué difieren' })).toBeVisible();
  await expect(sismo.getByText('Dijo 6.1.')).toBeVisible();
  await expect(sismo.getByText('Dijo 5.8.')).toBeVisible();
  await expect(sismo.getByText('Solo lo publica Diario B.')).toBeVisible();
  await expect(sismo.getByRole('link', { name: 'Sismo de 5.8 con daños' })).toHaveAttribute('href', 'https://example.com/sismo-b');

  const pregunta = sismo.getByText('¿Qué registro oficial permitiría comparar las magnitudes?');
  await expect(pregunta).toBeHidden();
  await sismo.getByText('Para pensar').click();
  await expect(pregunta).toBeVisible();

  const unam = page.getByRole('listitem').filter({ has: page.getByRole('heading', { name: 'Becas de la UNAM' }) });
  await expect(unam.getByText('Una sola fuente')).toBeVisible();
  await expect(unam.getByRole('heading', { name: 'En qué difieren' })).toHaveCount(0);
  await expect(unam.getByText('Para pensar')).toHaveCount(0);
  // Su única fuente ya está en la tarjeta con el mismo título y enlace: no se repite plegada.
  await expect(unam.getByText('Cómo lo cuenta la fuente')).toHaveCount(0);
  await expect(unam.getByRole('link', { name: 'Leer en la fuente' })).toHaveAttribute('href', 'https://example.com/unam');

  // La etiqueta usa el mismo estilo para todos los estados: no juzga con colores.
  const clases = await page.locator('[data-estado-contraste]').evaluateAll((etiquetas) => etiquetas.map((etiqueta) => etiqueta.className));
  expect(new Set(clases).size).toBe(1);
  expect(clases[0]).not.toMatch(/exito|aviso|error|info/);

  await page.getByRole('tab', { name: 'México y mundo' }).click();
  await expect(page.getByRole('heading', { name: 'Sismo en Oaxaca' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Becas de la UNAM' })).toHaveCount(0);
});

test('dibuja las noticias por tandas de 12 y muestra más con el botón', async ({ page }) => {
  const notas = Array.from({ length: 30 }, (_, indice) => ({
    titulo: `Noticia ${indice + 1}`, fuente: 'Diario', fecha: '2026-11-28T19:00:00Z', categoria: 'ia',
    resumen: 'Resumen.', url: `https://example.com/${indice + 1}`, tambien_en: [], relevancia: 1,
  }));
  const datos = JSON.stringify(notas).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  await page.route('**/noticias/', async (ruta) => {
    const respuesta = await ruta.fetch();
    const html = (await respuesta.text()).replace(/data-lote="[^"]*"/, `data-lote="${datos}"`);
    await ruta.fulfill({ response: respuesta, body: html });
  });

  await page.goto('/noticias/');
  const tarjetas = page.locator('[data-tarjetas-noticias] > li');
  await expect(tarjetas).toHaveCount(12);
  const mas = page.getByRole('button', { name: 'Mostrar más noticias (18 restantes)' });
  await mas.click();
  await expect(tarjetas).toHaveCount(24);
  await expect(page.getByRole('link', { name: 'Leer en la fuente' }).nth(12)).toBeFocused();
  await page.getByRole('button', { name: 'Mostrar más noticias (6 restantes)' }).click();
  await expect(tarjetas).toHaveCount(30);
  await expect(page.locator('[data-mas-noticias]')).toBeHidden();

  await page.getByRole('tab', { name: 'IA', exact: true }).click();
  await expect(tarjetas).toHaveCount(12);
});

// El service worker respondería las recargas sin pasar por page.route.
test.describe('portada', () => {
  test.use({ serviceWorkers: 'block' });
  for (const [ancho, alto] of [[1920, 1080], [1366, 768], [1100, 800], [800, 1000]]) for (const conFoto of [true, false]) {
    test(`la portada destaca la primera nota y reparte las filas sin huecos a ${ancho} px, principal ${conFoto ? 'con' : 'sin'} foto`, async ({ page }) => {
      const area = ({ width, height }: { width: number; height: number }) => width * height;
      const imagen = { url: 'https://imagenes.example/foto.png', alt: 'Foto', credito: 'Diario' };
      const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');
      let notas: object[] = [];
      await page.route('https://imagenes.example/**', (ruta) => ruta.fulfill({ status: 200, contentType: 'image/png', body: png }));
      await page.route('**/noticias/', async (ruta) => {
        const respuesta = await ruta.fetch();
        const datos = JSON.stringify(notas).replaceAll('&', '&amp;').replaceAll('"', '&quot;');
        const html = (await respuesta.text()).replace(/data-lote="[^"]*"/, `data-lote="${datos}"`);
        await ruta.fulfill({ response: respuesta, body: html });
      });

      await page.setViewportSize({ width: ancho, height: alto });
      for (const cantidad of [1, 2, 3, 4, 5, 6, 7, 12]) {
        const caso = `${cantidad} notas a ${ancho} px, principal ${conFoto ? 'con' : 'sin'} foto`;
        notas = Array.from({ length: cantidad }, (_, indice) => ({
          titulo: `Nota ${indice + 1}`, fuente: `Diario ${indice}`, fecha: '2026-11-28T19:00:00Z', categoria: 'ia',
          resumen: 'Resumen.', url: `https://example.com/${indice}`, tambien_en: [], relevancia: 1,
          ...(indice === 0 && !conFoto ? {} : { imagen }),
        }));
        await page.goto('/noticias/');
        await expect(page.locator('.nota')).toHaveCount(cantidad);
        const { portada, tarjetas, titulos, fotos } = await page.evaluate(() => {
          const caja = (elemento: Element) => {
            const { left, right, top, bottom, width, height } = elemento.getBoundingClientRect();
            return { left, right, top, bottom, width, height };
          };
          // Fuera de pantalla, content-visibility daría un alto provisional en lugar del real.
          document.querySelectorAll<HTMLElement>('.nota').forEach((nota) => { nota.style.contentVisibility = 'visible'; });
          return {
            portada: caja(document.querySelector('.portada')!),
            tarjetas: [...document.querySelectorAll('.nota')].map(caja),
            titulos: [...document.querySelectorAll('.nota-titulo')].map((titulo) => parseFloat(getComputedStyle(titulo).fontSize)),
            fotos: [...document.querySelectorAll('.nota img')].map(caja),
          };
        });
        // El borde derecho de la última tarjeta coincide con el de la portada: no queda hueco al final.
        expect(Math.abs(tarjetas.at(-1)!.right - portada.right), caso).toBeLessThanOrEqual(2);
        // La principal lleva el titular más grande; con foto, también ocupa más área que cualquier otra.
        for (const titulo of titulos.slice(1)) expect(titulos[0], caso).toBeGreaterThan(titulo);
        if (conFoto) for (const otra of tarjetas.slice(1)) expect(area(tarjetas[0]), caso).toBeGreaterThan(area(otra));
        for (const foto of fotos) expect(foto.height, caso).toBeLessThan(alto * 0.8);
      }
    });
  }
});
