import { expect, test } from '@playwright/test';

test('muestra los caminos por etapas y abre una lección de seguridad con su siguiente', async ({ page }) => {
  await page.goto('/ruta/');
  for (const camino of ['Fundamentos', 'Fullstack', 'Machine Learning', 'Ciberseguridad']) {
    await expect(page.getByRole('heading', { level: 2, name: camino })).toBeVisible();
  }

  const seguridad = page.locator('#seguridad');
  await expect(seguridad.getByRole('heading', { level: 3, name: 'Etapa 1 · Bloque actual' })).toBeVisible();
  await expect(seguridad.getByText('Tríada CIA, modelado de amenazas, permiso y legalidad')).toBeVisible();
  await expect(seguridad.getByText('Próximamente').first()).toBeVisible();
  await expect(seguridad.getByText(/Lectura: 0 %/).first()).toBeVisible();
  await expect(page.locator('#fundamentos').getByRole('heading', { level: 3, name: 'Etapa 1 · Bloque actual' })).toBeVisible();

  await seguridad.getByRole('link', { name: 'Pensar como atacante, actuar con permiso' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Pensar como atacante, actuar con permiso' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Contenido de la lección' })).toContainText('Modelar amenazas en cuatro preguntas');
  await page.getByRole('link', { name: /Tu primera línea de defensa eres tú/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Tu primera línea de defensa eres tú' })).toBeVisible();

  await page.getByRole('link', { name: 'Ciberseguridad', exact: true }).click();
  await expect(page).toHaveURL(/\/ruta\/#seguridad$/);
});

test('una nota de una lección de la ruta vuelve a su párrafo desde Apuntes', async ({ page }) => {
  await page.goto('/ruta/seguridad/01-mentalidad-y-etica/');
  await page.getByText('Aún no hay notas ni subrayados.').waitFor();

  const frase = 'Quien piensa en seguridad';
  await page.locator('[data-lectura] > p').filter({ hasText: frase }).first().evaluate((parrafo, texto) => {
    const nodo = [...parrafo.childNodes].find((hijo) => hijo.nodeType === Node.TEXT_NODE && hijo.textContent?.includes(texto))!;
    const inicio = nodo.textContent!.indexOf(texto);
    const rango = document.createRange();
    rango.setStart(nodo, inicio);
    rango.setEnd(nodo, inicio + texto.length);
    const seleccion = window.getSelection()!;
    seleccion.removeAllRanges();
    seleccion.addRange(rango);
  }, frase);
  await page.getByRole('button', { name: 'Nota', exact: true }).click();
  await page.getByLabel('Tu nota').fill('Pensar en el mal uso, no solo en el uso.');
  await page.getByRole('button', { name: 'Guardar nota' }).click();
  await expect(page.getByText('Nota guardada.')).toBeVisible();

  await page.goto('/apuntes/');
  await page.getByRole('link', { name: 'Pensar como atacante, actuar con permiso' }).click();
  await expect(page).toHaveURL(/\/ruta\/seguridad\/01-mentalidad-y-etica\/#/);
  await expect(page.getByRole('heading', { level: 1, name: 'Pensar como atacante, actuar con permiso' })).toBeVisible();
});
