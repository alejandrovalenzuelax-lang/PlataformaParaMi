import { readFileSync } from 'node:fs';
import { expect, test, vi } from 'vitest';
import { extraerNoticias, limpiarImagen } from '../../src/lib/noticias.ts';
import type { Fuente } from '../../src/lib/noticias.ts';
import { completarImagenes, dominioBase, extraerOgImage, mismoSitio } from './imagen.ts';
import { descargarTexto } from './red.ts';

const ahora = new Date('2026-11-28T12:00:00Z');
const diario: Fuente = { nombre: 'Diario', categoria: 'mexico-mundo', url: 'https://feeds.diario.example/rss' };
const xml = readFileSync(new URL('./__fixtures__/imagenes.xml', import.meta.url), 'utf8');

test('toma la imagen del feed (media:content, enclosure, media:thumbnail) solo con https y con crédito', () => {
  const porUrl = new Map(extraerNoticias(xml, diario, ahora).map((nota) => [nota.url.split('/').at(-1), nota.imagen]));

  expect(porUrl.get('media-content')).toEqual({
    url: 'https://cdn.diario.example/foto.jpg?auth=abc&width=500',
    alt: 'Vista del Congreso durante la votación',
    credito: 'Diario',
  });
  expect(porUrl.get('enclosure')).toEqual({
    url: 'https://cdn.diario.example/enclosure.png',
    alt: 'Imagen de la nota: Nota con enclosure',
    credito: 'Diario',
  });
  expect(porUrl.get('miniatura')?.url).toBe('https://cdn.diario.example/miniatura.webp');
  expect(porUrl.get('sin-https')).toBeUndefined();
});

test('limpia la URL de la imagen sin reordenar la consulta firmada', () => {
  expect(limpiarImagen('https://cdn.example/a.jpg?z=1&a=2&fbclid=x#frag', 'https://cdn.example/'))
    .toBe('https://cdn.example/a.jpg?z=1&a=2');
  expect(limpiarImagen('https://cdn.example/r/?url=https%3A%2F%2Fcdn.example%2Fb.jpg', 'https://cdn.example/'))
    .toBe('https://cdn.example/r/?url=https%3A%2F%2Fcdn.example%2Fb.jpg');
  expect(limpiarImagen('https://static.example/a.jpg?maca=spa-rss', 'https://cdn.example/')).toBe('https://static.example/a.jpg');
  expect(limpiarImagen('javascript:alert(1)', 'https://cdn.example/')).toBeUndefined();
  expect(limpiarImagen('https://usuario:clave@cdn.example/a.jpg', 'https://cdn.example/')).toBeUndefined();
  expect(limpiarImagen('//cdn.example/a.jpg', 'https://cdn.example/')).toBe('https://cdn.example/a.jpg');
});

test('lee og:image del <head> con su texto alternativo', () => {
  const html = `<html><head><meta content="https://cdn.example/og.jpg?a=1&amp;b=2" property="og:image">
    <meta property='og:image:alt' content='Fachada del Senado'></head>
    <body><meta property="og:image" content="https://otro.example/no.jpg"></body></html>`;
  expect(extraerOgImage(html)).toEqual({ url: 'https://cdn.example/og.jpg?a=1&b=2', alt: 'Fachada del Senado' });
  expect(extraerOgImage('<head><title>Sin imagen</title></head>')).toBeUndefined();
});

test('reconoce el mismo sitio aunque el feed viva en otro subdominio', () => {
  expect(dominioBase('www.eluniversal.com.mx')).toBe('eluniversal.com.mx');
  expect(dominioBase('feeds.bbci.co.uk')).toBe('bbci.co.uk');
  expect(mismoSitio('https://rss.dw.com/xml/rss-sp-all', 'https://www.dw.com/es/nota')).toBe(true);
  expect(mismoSitio('https://feeds.bbci.co.uk/mundo/rss.xml', 'https://www.bbc.com/mundo/articles/x')).toBe(false);
});

test('completa con og:image solo las notas sin imagen y del mismo sitio, con tiempo límite', async () => {
  const [conImagen, sinImagen] = extraerNoticias(xml, diario, ahora);
  const entradas = [
    conImagen,
    { ...sinImagen, imagen: undefined, url: 'https://www.diario.example/nacional/og' },
    { ...sinImagen, imagen: undefined, url: 'https://otro-sitio.example/nota' },
  ];
  const solicitar = vi.fn<typeof fetch>().mockImplementation(async () =>
    new Response('<head><meta property="og:image" content="https://cdn.diario.example/og.jpg"></head>'));

  await completarImagenes(entradas, [diario], solicitar);

  expect(solicitar).toHaveBeenCalledOnce();
  expect(solicitar).toHaveBeenCalledWith('https://www.diario.example/nacional/og', expect.objectContaining({
    redirect: 'error', signal: expect.any(AbortSignal),
  }));
  expect(entradas[1].imagen).toEqual({
    url: 'https://cdn.diario.example/og.jpg', alt: `Imagen de la nota: ${sinImagen.titulo}`, credito: 'Diario',
  });
  expect(entradas[2].imagen).toBeUndefined();
  expect(entradas[0].imagen).toEqual(conImagen.imagen);
});

test('si la página no responde, la nota queda sin imagen', async () => {
  const [, sinImagen] = extraerNoticias(xml, diario, ahora);
  const entrada = { ...sinImagen, imagen: undefined, url: 'https://diario.example/caida' };
  await completarImagenes([entrada], [diario], vi.fn<typeof fetch>().mockRejectedValue(new Error('Tiempo agotado')));
  expect(entrada.imagen).toBeUndefined();
});

test('con truncar lee solo hasta el límite en lugar de fallar', async () => {
  const solicitar = vi.fn<typeof fetch>().mockResolvedValue(new Response('123456789'));
  await expect(descargarTexto('https://diario.example/', {}, 4, solicitar, { truncar: true })).resolves.toBe('1234');
});
