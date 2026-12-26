import { readFile } from 'node:fs/promises';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

test.use({ serviceWorkers: 'block' });

const terminal = 'La terminal: moverte, buscar, tuberías y permisos';
const web = 'Cómo funciona la web y el protocolo HTTP';
const git = 'Git de verdad: ramas, merge, rebase y conflictos';

/** Abre Inicio en un día fijo, con las lecciones indicadas ya guardadas en el avance. */
async function abrir(page: Page, dia: string, registros: { leccion: string; porcentaje: number; dia: string }[] = []) {
  await page.clock.setFixedTime(new Date(`${dia}T18:00:00Z`));
  await page.goto('/');
  await expect(semana(page)).toHaveCount(7);
  if (!registros.length) return;
  await page.evaluate((filas) => new Promise<void>((listo, falla) => {
    const apertura = indexedDB.open('plataforma-para-mi');
    apertura.onerror = falla;
    apertura.onsuccess = () => {
      const base = apertura.result;
      const transaccion = base.transaction('progreso', 'readwrite');
      for (const { leccion, porcentaje, dia: fecha } of filas) {
        const visita = `${fecha}T18:00:00.000Z`;
        transaccion.objectStore('progreso').put({ leccion, porcentaje, vista: true, ultima_visita: visita, ...(porcentaje === 100 && { terminada: visita }) });
      }
      transaccion.oncomplete = () => { base.close(); listo(); };
      transaccion.onerror = falla;
    };
  }), registros);
  await page.reload();
  await expect(semana(page)).toHaveCount(7);
}

const semana = (page: Page) => page.locator('[data-calendario-semana] > li');
const dia = (page: Page, fecha: string) => page.locator(`[data-calendario-semana] > [data-fecha="${fecha}"]`);
const panelHoy = (page: Page) => page.getByRole('region', { name: 'Hoy', exact: true });
const hoyTeToca = (page: Page) => page.getByRole('region', { name: 'Hoy te toca' });

test('un día normal: hoy, semana y mes enlazan a la lección y a su temario', async ({ page }) => {
  await abrir(page, '2026-12-28');
  await expect(panelHoy(page)).toContainText(terminal);
  await expect(hoyTeToca(page)).toContainText(`Empieza: ${terminal}`);
  await expect(dia(page, '2026-12-28')).toHaveAttribute('aria-current', 'date');
  await expect(dia(page, '2026-12-29')).toContainText('50 min');
  await expect(dia(page, '2026-12-29').getByRole('link', { name: 'Temario de FP26' })).toHaveAttribute('href', '/materias/fp26/');
  await expect(dia(page, '2027-01-01').getByRole('link', { name: 'Tarjetas' })).toHaveAttribute('href', '/repasar/');
  await expect(dia(page, '2027-01-02')).toContainText('Libre');

  // Todos los enlaces de los meses del plan llevan a una página que existe, y las anclas también.
  const enlaces = new Set<string>();
  const mes = page.getByRole('table', { name: /de 202\d/ });
  await expect(mes.getByRole('columnheader')).toHaveCount(7);
  const siguiente = page.getByRole('button', { name: 'Mes siguiente' });
  for (const nombre of ['diciembre de 2026', 'enero de 2027', 'febrero de 2027', 'marzo de 2027', 'abril de 2027']) {
    await expect(page.getByRole('heading', { name: nombre })).toBeVisible();
    for (const url of await mes.getByRole('link').evaluateAll((nodos) => nodos.map((nodo) => nodo.getAttribute('href')!))) enlaces.add(url);
    await siguiente.press('Enter');
  }
  await expect(siguiente).toHaveAttribute('aria-disabled', 'true');
  await expect(siguiente).toBeFocused();
  expect(enlaces.size).toBeGreaterThan(80);
  const paginas = new Map<string, string>();
  for (const url of enlaces) {
    const [ruta, ancla] = url.split('#');
    if (!paginas.has(ruta)) {
      const respuesta = await page.request.get(ruta);
      expect(respuesta.status(), url).toBe(200);
      paginas.set(ruta, await respuesta.text());
    }
    if (ancla) expect(paginas.get(ruta), url).toContain(`id="${ancla}"`);
  }

  await page.getByRole('button', { name: 'Ir a hoy' }).click();
  await expect(page.getByRole('heading', { name: 'diciembre de 2026' })).toBeVisible();
  await panelHoy(page).getByRole('link', { name: 'Abrir lección' }).click();
  await expect(page.getByRole('heading', { level: 1, name: terminal })).toBeVisible();
});

test('con atraso, lo pendiente se recorre desde hoy sin avisos', async ({ page }) => {
  await abrir(page, '2027-01-13', [{ leccion: 'ruta/fundamentos/01-la-terminal', porcentaje: 100, dia: '2026-12-28' }]);
  await expect(dia(page, '2027-01-12')).toContainText('Sin lección');
  await expect(dia(page, '2027-01-13')).toContainText(web);
  await expect(dia(page, '2027-01-14')).toContainText(git);
  await expect(hoyTeToca(page)).toContainText(`Empieza: ${web}`);
  await expect(page.locator('[data-calendario]')).not.toContainText(/atras|perdi|vencid/i);
  await page.getByRole('button', { name: 'Mes anterior' }).click();
  await expect(page.locator('td[data-fecha="2026-12-28"]')).toContainText('Leída');
});

test('al terminar una lección queda leída y el plan avanza', async ({ page }) => {
  await abrir(page, '2026-12-28');
  await panelHoy(page).getByRole('link', { name: 'Abrir lección' }).click();
  await page.waitForURL(/01-la-terminal/);
  // La lección guarda su avance en segundo plano: volver a Inicio hasta que aparezca.
  const volverHasta = (comprobar: () => Promise<void>) => expect(async () => {
    await page.goto('/');
    await comprobar();
  }).toPass();
  await expect(page.getByRole('progressbar', { name: 'Avance de lectura' })).not.toHaveJSProperty('value', 0);
  await volverHasta(() => expect(panelHoy(page).getByRole('link', { name: 'Continuar lección' })).toBeVisible({ timeout: 1500 }));
  await expect(dia(page, '2026-12-28')).toContainText('En curso');
  await expect(hoyTeToca(page)).toContainText(`Continúa: ${terminal}`);

  await page.goto('/ruta/fundamentos/01-la-terminal/');
  await expect(async () => {
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(page.getByRole('progressbar', { name: 'Avance de lectura' })).toHaveJSProperty('value', 100, { timeout: 500 });
  }).toPass();
  await volverHasta(() => expect(dia(page, '2026-12-28')).toContainText('Leída', { timeout: 1500 }));
  await expect(panelHoy(page)).toContainText('Ya cumpliste con lo de hoy');
  await expect(hoyTeToca(page)).toContainText(`Listo por hoy. Sigue: ${web}`);
  await expect(page.locator('[data-resumen-plan]')).toContainText('1 de 71 lecciones leídas');
});

test('en día de repaso y en día libre, Inicio y calendario proponen lo mismo', async ({ page }) => {
  await abrir(page, '2027-01-08', [{ leccion: 'materias/fp26/01-como-funciona-la-web-http', porcentaje: 100, dia: '2027-01-05' }]);
  await expect(panelHoy(page)).toContainText('Día de repaso');
  await expect(panelHoy(page).getByRole('link', { name: 'Practicar FP26' })).toHaveAttribute('href', '/practicar/fp26/');
  await expect(hoyTeToca(page)).toContainText('Toca repaso: tus tarjetas y práctica de FP26');

  await page.clock.setFixedTime(new Date('2027-01-09T18:00:00Z'));
  await page.reload();
  await expect(panelHoy(page)).toContainText('Hoy es día libre');
  await expect(hoyTeToca(page)).toContainText(`Para adelantar: ${terminal}`);
});

test('cambiar los días de estudio reacomoda el plan, se guarda y entra al respaldo', async ({ page }) => {
  await abrir(page, '2026-12-28');
  await page.getByText('Días de estudio', { exact: true }).click();
  for (const nombre of ['lunes', 'miércoles', 'viernes']) await page.getByRole('checkbox', { name: nombre }).uncheck();
  await page.getByRole('checkbox', { name: 'sábado' }).check();
  await expect(page.getByText('Listo: el plan se acomodó a tus días.')).toBeVisible();
  const comprobar = async () => {
    await expect(dia(page, '2026-12-28')).toContainText('Libre');
    await expect(dia(page, '2026-12-29')).toContainText(terminal);
    await expect(dia(page, '2027-01-02')).toContainText('Repaso');
    await expect(hoyTeToca(page)).toContainText('Hoy es día libre');
  };
  await comprobar();
  await page.reload();
  await comprobar();

  // Cambiar otro ajuste no borra los días; exportar, borrar e importar los recupera.
  await page.goto('/ajustes/');
  await page.getByRole('radio', { name: 'Oscuro', exact: true }).check();
  const pendiente = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Exportar respaldo' }).click();
  const respaldo = JSON.parse(await readFile((await (await pendiente).path())!, 'utf8'));
  expect(respaldo.preferencias).toMatchObject({ tema: 'oscuro', diasEstudio: [2, 4, 6] });
  page.on('dialog', (confirmacion) => confirmacion.accept());
  await page.getByRole('button', { name: 'Borrar todos mis datos' }).click();
  await expect(page.getByRole('status')).toHaveText('Datos borrados.');

  const importar = (contenido: unknown) => page.getByLabel('Importar respaldo').setInputFiles({
    name: 'respaldo.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(contenido)),
  });
  await importar({ ...respaldo, preferencias: { diasEstudio: [9] } });
  await expect(page.getByRole('status')).toHaveText('Las preferencias del respaldo no tienen un formato válido.');
  await importar(respaldo);
  await expect(page.getByRole('status')).toHaveText(/importado/);
  await page.goto('/');
  await comprobar();

  // Un respaldo anterior, sin esta preferencia, vuelve a lunes a viernes.
  await page.goto('/ajustes/');
  await importar({ ...respaldo, preferencias: { tema: 'oscuro' } });
  await expect(page.getByRole('status')).toHaveText(/importado/);
  await page.goto('/');
  await expect(dia(page, '2026-12-28')).toContainText(terminal);
});

test('no deja quedarse sin días de estudio', async ({ page }) => {
  await abrir(page, '2026-12-28');
  await page.getByText('Días de estudio', { exact: true }).click();
  for (const nombre of ['lunes', 'martes', 'miércoles', 'jueves']) await page.getByRole('checkbox', { name: nombre }).uncheck();
  const viernes = page.getByRole('checkbox', { name: 'viernes' });
  await viernes.click();
  await expect(viernes).toBeChecked();
  await expect(page.getByText('Deja al menos un día de estudio.')).toBeVisible();
  await expect(dia(page, '2027-01-01')).toContainText(terminal);
});

test('en un celular de 360 px va primero hoy, luego la semana, y el mes es una lista', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await abrir(page, '2027-01-05');
  await page.getByText('Días de estudio', { exact: true }).click();
  const alto = async (nombre: RegExp) => (await page.getByRole('heading', { name: nombre }).boundingBox())!.y;
  expect(await alto(/^Hoy$/)).toBeLessThan(await alto(/^Esta semana$/));
  expect(await alto(/^Esta semana$/)).toBeLessThan(await alto(/^enero de 2027$/));
  await expect(page.locator('[data-calendario] table')).toBeHidden();
  await page.getByRole('button', { name: 'Mes siguiente' }).click();
  await expect(page.locator('[data-calendario-lista-mes] > li').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`con lecciones leídas y en curso no hay fallas graves de accesibilidad (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    await abrir(page, '2026-12-30', [
      { leccion: 'ruta/fundamentos/01-la-terminal', porcentaje: 100, dia: '2026-12-28' },
      { leccion: 'materias/fp26/01-como-funciona-la-web-http', porcentaje: 40, dia: '2026-12-29' },
    ]);
    await page.getByText('Días de estudio', { exact: true }).click();
    const { violations } = await new AxeBuilder({ page }).include('[data-calendario]').analyze();
    expect(violations.filter(({ impact }) => impact === 'serious' || impact === 'critical')).toEqual([]);
  });
}

test.describe('sin JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('muestra el plan como lista por semanas', async ({ page }) => {
    await page.goto('/');
    const calendario = page.locator('[data-calendario]');
    await expect(calendario.getByRole('heading', { name: /^Semana del/ })).toHaveCount(17);
    await expect(calendario.getByRole('link', { name: terminal })).toBeVisible();
    await expect(calendario.getByText('Preparando tu plan…')).toBeHidden();
  });
});
