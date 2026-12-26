import { expect, test } from '@playwright/test';

async function sembrarProgreso(
  page: import('@playwright/test').Page,
  registros: Array<{ leccion: string; porcentaje: number; ultima_visita: string; vista?: boolean }>,
) {
  await page.evaluate(async (items) => {
    await new Promise<void>((resolve, reject) => {
      const apertura = indexedDB.open('plataforma-para-mi');
      apertura.onerror = () => reject(apertura.error);
      apertura.onsuccess = () => {
        const db = apertura.result;
        const tx = db.transaction('progreso', 'readwrite');
        const store = tx.objectStore('progreso');
        store.clear();
        for (const item of items) {
          store.put({ vista: true, ...item });
        }
        tx.oncomplete = () => {
          db.close();
          resolve();
        };
        tx.onerror = () => {
          db.close();
          reject(tx.error);
        };
      };
    });
  }, registros);
}

test('el índice de materia muestra Empezar y la primera lección sin desplazarse a 375x812 (sin avance)', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/materias/fp27/');

  const cta = page.locator('[data-cta-materia]');
  await expect(cta).toBeVisible();
  await expect(cta).toHaveText('Empezar');
  await expect(cta).toHaveAttribute('href', '/materias/fp27/01-ejemplo/');
  await expect(page.locator('[data-cta-practicar-secundario]')).toBeVisible();

  const primeraLeccion = page.locator('section[aria-labelledby="lecciones"] ul li a').first();
  await expect(primeraLeccion).toBeVisible();

  const cajaCta = await cta.boundingBox();
  const cajaPrimera = await primeraLeccion.boundingBox();
  expect(cajaCta).not.toBeNull();
  expect(cajaPrimera).not.toBeNull();
  expect(cajaCta!.y + cajaCta!.height).toBeLessThanOrEqual(812);
  expect(cajaPrimera!.y).toBeLessThan(812);

  const presentacion = page.getByText('Presentación, proyecto final y criterios');
  await expect(presentacion).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Proyecto final' })).toBeVisible();
});

test('con solo la lección 04 a medias, el botón principal abre la lección 04 con Continuar', async ({ page }) => {
  await page.goto('/materias/fp27/');
  await sembrarProgreso(page, [
    {
      leccion: 'materias/fp27/04-aritmetica-y-alu',
      porcentaje: 45,
      ultima_visita: '2026-12-25T15:00:00.000Z',
    },
  ]);

  await page.reload();
  const cta = page.locator('[data-cta-materia]');
  await expect(cta).toHaveText(/Continuar: Aritmética digital/);
  await expect(cta).toHaveAttribute('href', '/materias/fp27/04-aritmetica-y-alu/');
  await expect(page.locator('[data-cta-practicar-secundario]')).toBeVisible();
});

test('con todas las lecciones al 100 %, la acción principal es Practicar examen y no se repite al lado', async ({ page }) => {
  await page.goto('/materias/fp27/');
  const claves = await page.locator('[data-progreso]').evaluateAll((nodos) =>
    nodos.map((n) => n.getAttribute('data-progreso')!).filter(Boolean),
  );
  expect(claves.length).toBeGreaterThan(0);

  await sembrarProgreso(
    page,
    claves.map((leccion, idx) => ({
      leccion,
      porcentaje: 100,
      ultima_visita: `2026-12-25T10:0${idx}:00.000Z`,
    })),
  );

  await page.reload();
  const cta = page.locator('[data-cta-materia]');
  await expect(cta).toHaveText('Practicar examen');
  await expect(cta).toHaveAttribute('href', '/practicar/fp27/');
  await expect(page.locator('[data-cta-practicar-secundario]')).toBeHidden();
});
