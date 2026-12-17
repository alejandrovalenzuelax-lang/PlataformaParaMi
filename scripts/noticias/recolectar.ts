import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'astro/zod';
import { noticia } from '../../src/lib/esquemas.ts';
import { agrupar, coinciden, entidadesFrecuentes, extraerNoticias, mismoHecho, ordenar } from '../../src/lib/noticias.ts';
import type { Entrada, Fuente, Noticia } from '../../src/lib/noticias.ts';
import { armarContrastes, conocidosDe } from './contraste.ts';
import { completarImagenes } from './imagen.ts';
import { descargarTexto } from './red.ts';
import { resumir } from './resumen.ts';
import fuentesConfiguradas from './fuentes.json' with { type: 'json' };

const fuentes = z.array(z.strictObject({
  nombre: z.string().min(1),
  url: z.url({ protocol: /^https$/ }).refine((enlace) => {
    const url = new URL(enlace);
    return !url.username && !url.password && !url.hash;
  }),
  categoria: noticia.shape.categoria,
  requiere_tema: z.enum(['tecnologia', 'cursos', 'mexicoLatam']).optional(),
})).min(1).parse(fuentesConfiguradas) satisfies Fuente[];

const lote = z.object({ noticias: z.array(noticia) });
const directorio = fileURLToPath(new URL('../../src/content/noticias/', import.meta.url));
const fechaLocal = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Mexico_City', dateStyle: 'short' });
const milisegundosDia = 24 * 60 * 60 * 1000;

async function descargarFuente(fuente: Fuente, ahora: Date) {
  try {
    const xml = await descargarTexto(fuente.url, {
      headers: {
        'user-agent': 'PlataformaParaMi/1.0 (RSS)',
        accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml',
      },
    }, 2 * 1024 * 1024);
    const entradas = extraerNoticias(xml, fuente, ahora);
    console.log(`${fuente.nombre}: ${entradas.length} entradas recientes.`);
    return entradas;
  } catch (error) {
    console.warn(`${fuente.nombre}: ${error instanceof Error ? error.message : 'feed no disponible'}`);
    return undefined;
  }
}

async function leerPublicadas(ahora: Date) {
  await mkdir(directorio, { recursive: true });
  const hoy = fechaLocal.format(ahora);
  const desde = fechaLocal.format(new Date(ahora.getTime() - 3 * milisegundosDia));
  const nombres = (await readdir(directorio)).filter((nombre) =>
    /^\d{4}-\d{2}-\d{2}\.json$/.test(nombre) && nombre >= `${desde}.json` && nombre <= `${hoy}.json`,
  );

  const publicadas: Noticia[] = [];
  let actuales: Noticia[] = [];
  for (const nombre of nombres) {
    const contenido = lote.parse(JSON.parse(await readFile(join(directorio, nombre), 'utf8')));
    if (nombre === `${hoy}.json`) actuales = contenido.noticias;
    else publicadas.push(...contenido.noticias);
  }
  return { hoy, actuales, publicadas };
}

async function guardar(fecha: string, noticias: Noticia[]) {
  const archivo = join(directorio, `${fecha}.json`);
  const temporal = join(directorio, `.${fecha}-${randomUUID()}.tmp`);
  try {
    await writeFile(temporal, JSON.stringify(lote.parse({ noticias }), null, 2) + '\n', { flag: 'wx' });
    await rename(temporal, archivo);
  } finally {
    await rm(temporal, { force: true });
  }
}

async function ejecutar() {
  const sinGuardar = process.argv.includes('--sin-guardar');
  const ahora = new Date();
  const resultados = await Promise.all(fuentes.map((fuente) => descargarFuente(fuente, ahora)));
  const correctos = resultados.filter((resultado): resultado is Entrada[] => resultado !== undefined);
  if (!correctos.length) throw new Error('No se pudo leer ninguna fuente.');

  const { hoy, actuales, publicadas } = await leerPublicadas(ahora);
  const crudas = correctos.flat().sort(ordenar);
  // Mismo hecho en varias fuentes (G-44): sin contar las entidades que aparecen en muchas notas.
  const frecuentes = entidadesFrecuentes([...crudas, ...actuales]);
  const entradas = agrupar(crudas, publicadas, (a, b) => mismoHecho(a, b, frecuentes));
  const nuevas = entradas.filter((entrada) => !actuales.some((nota) =>
    coinciden(nota, entrada) || nota.tambien_en.some(({ url }) => url === entrada.url)
      || entrada.tambien_en.some(({ url }) => url === nota.url),
  ));
  // Las entradas son los mismos objetos en `nuevas` y `entradas`: la imagen llega también a las alternativas.
  await completarImagenes(nuevas, fuentes);
  const llave = sinGuardar ? undefined : process.env.GEMINI_API_KEY;
  const nuevasResumidas = await resumir(nuevas, llave);
  const alternativas = entradas.map(({ descripcion, ...entrada }) => ({ ...entrada, resumen: descripcion }));
  const agrupadas = agrupar([...actuales, ...nuevasResumidas, ...alternativas], [], (a, b) => mismoHecho(a, b, frecuentes))
    .filter((entrada) => Date.parse(entrada.fecha) >= ahora.getTime() - 3 * milisegundosDia)
    .sort(ordenar);
  const noticias = await armarContrastes(agrupadas, conocidosDe([...crudas, ...entradas], actuales), llave);
  const conVariasFuentes = noticias.filter(({ contraste }) => (contraste?.como_lo_cuenta.length ?? 0) > 1);
  console.log(`${conVariasFuentes.length} grupos con varias fuentes, ${conVariasFuentes.filter(({ contraste }) => contraste?.estado).length} con contraste.`);

  console.log(`${correctos.length}/${fuentes.length} fuentes leídas. ${nuevas.length} notas nuevas, ${noticias.length} en el lote de hoy.`);
  if (sinGuardar) return;
  if (JSON.stringify(noticias) === JSON.stringify(actuales)) return;
  await guardar(hoy, noticias);
}

ejecutar().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : 'Falló la recolección.');
  process.exitCode = 1;
});
