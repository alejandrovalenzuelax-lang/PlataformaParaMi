import { expect, test } from '@playwright/test';

const vistas = [
  '/',
  '/materias/',
  '/materias/fp27/',
  '/materias/fp27/04-aritmetica-y-alu/',
  '/ruta/',
  '/progreso/',
  '/practicar/',
  '/practicar/fp27/',
  '/noticias/',
  '/cursos/',
  '/carrera/',
  '/glosario/',
  '/apuntes/',
  '/buscar/',
  '/ajustes/',
  '/repasar/',
  '/sin-conexion/',
  '/ruta/proyectos/sitios-para-negocios/',
];

async function medirColumnasContenido(page: import('@playwright/test').Page) {
  return page.evaluate(() => {
    const main = document.querySelector('main');
    if (!main) return { anchoColumnas: 0, minL: 0, maxR: 0, scrollW: 0, innerW: window.innerWidth };

    // Mide columnas reales con contenido visible (excluye H1, scripts, nodos ocultos y contenedores vacíos)
    const candidatos = main.querySelectorAll<HTMLElement>(
      'section, article, aside, form, fieldset, nav, details, ul, ol, table',
    );
    let minL = Infinity;
    let maxR = -Infinity;

    for (const el of candidatos) {
      if (el.closest('[hidden]') || el.hasAttribute('hidden')) continue;
      if (el.closest('header') || el.closest('footer')) continue;
      const estilo = getComputedStyle(el);
      if (estilo.display === 'none' || estilo.visibility === 'hidden') continue;
      if (estilo.position === 'fixed') continue;
      const texto = (el.textContent ?? '').trim();
      const tieneControles = el.querySelector('input, select, button, progress, svg, img') !== null;
      if (!texto && !tieneControles) continue;

      const r = el.getBoundingClientRect();
      if (r.width > 40 && r.height > 20) {
        minL = Math.min(minL, r.left);
        maxR = Math.max(maxR, r.right);
      }
    }

    const anchoColumnas = minL < maxR ? Math.round(maxR - minL) : 0;
    return {
      anchoColumnas,
      minL: Number.isFinite(minL) ? Math.round(minL) : 0,
      maxR: Number.isFinite(maxR) ? Math.round(maxR) : 0,
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
    };
  });
}

for (const ancho of [1440, 1920]) {
  test(`las columnas de contenido aprovechan al menos 90 % del ancho a ${ancho} px sin desborde`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 900 });

    for (const vista of vistas) {
      await page.goto(vista, { waitUntil: 'networkidle' });
      const med = await medirColumnasContenido(page);
      const proporcion = med.anchoColumnas / ancho;
      expect(
        proporcion,
        `${vista} a ${ancho}px usó ${med.anchoColumnas}px (${Math.round(proporcion * 100)}%)`,
      ).toBeGreaterThanOrEqual(0.9);
      expect(
        med.scrollW,
        `${vista} a ${ancho}px desborda horizontalmente (${med.scrollW} > ${med.innerW})`,
      ).toBeLessThanOrEqual(med.innerW + 1);
    }
  });
}

test('a 2560 px el contenido queda limitado a <= 2200 px y centrado', async ({ page }) => {
  await page.setViewportSize({ width: 2560, height: 1080 });
  await page.goto('/materias/fp27/04-aritmetica-y-alu/', { waitUntil: 'networkidle' });
  const med = await medirColumnasContenido(page);
  expect(med.anchoColumnas).toBeLessThanOrEqual(2200);
  expect(med.anchoColumnas).toBeGreaterThanOrEqual(1900);
  const margenIzq = med.minL;
  const margenDer = 2560 - med.maxR;
  expect(Math.abs(margenIzq - margenDer)).toBeLessThanOrEqual(40);
});

for (const ancho of [1366, 1920]) {
  test(`en la lección a ${ancho} px el texto queda cerca de los apuntes y con medida cómoda`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 900 });
    await page.goto('/materias/fp27/04-aritmetica-y-alu/', { waitUntil: 'networkidle' });
    const { hueco, caracteres } = await page.evaluate(() => {
      const parrafo = [...document.querySelectorAll<HTMLElement>('[data-lectura] > p')]
        .sort((a, b) => b.textContent!.length - a.textContent!.length)[0];
      const rango = document.createRange();
      rango.selectNodeContents(parrafo);
      const renglones = new Set([...rango.getClientRects()].map(({ bottom }) => Math.round(bottom / 20))).size;
      return {
        hueco: document.querySelector('[data-anotaciones]')!.getBoundingClientRect().left - parrafo.getBoundingClientRect().right,
        caracteres: parrafo.textContent!.length / renglones,
      };
    });
    expect(hueco).toBeLessThanOrEqual(240);
    expect(caracteres).toBeGreaterThanOrEqual(55);
    expect(caracteres).toBeLessThanOrEqual(85);
  });
}
