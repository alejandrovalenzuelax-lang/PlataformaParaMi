import { describe, expect, it } from 'vitest';
import {
  agrupar,
  canonizarUrl,
  coinciden,
  extraerNoticias,
  ordenar,
  recortar,
  textoPlano,
  type Entrada,
  type Fuente,
} from './noticias';

const fuenteBase: Fuente = {
  nombre: 'Fuente de prueba',
  categoria: 'tecnologia',
  url: 'https://ejemplo.org/feed.xml',
};

describe('noticias (normalización, extracción y deduplicación)', () => {
  it('limpia HTML con textoPlano y recorta respetando límites y espacios', () => {
    expect(textoPlano('<p>Hola <script>alert(1)</script> <b>mundo</b></p>')).toBe('Hola mundo');
    expect(textoPlano('')).toBe('');
    expect(recortar('Texto corto', 50)).toBe('Texto corto');
    expect(recortar('Una oración suficientemente larga para recortar limpio', 25)).toMatch(/…$/);
  });

  it('canoniza URLs quitando rastreadores UTM, hash y barras finales, y rechaza protocolos inseguros', () => {
    expect(
      canonizarUrl('https://ejemplo.org/nota/?utm_source=x&b=2&a=1&fbclid=9#top', 'https://ejemplo.org'),
    ).toBe('https://ejemplo.org/nota?a=1&b=2');
    expect(canonizarUrl('javascript:alert(1)', 'https://ejemplo.org')).toBeUndefined();
    expect(canonizarUrl('https://user:pass@ejemplo.org/privado', 'https://ejemplo.org')).toBeUndefined();
  });

  it('rechaza XML con DOCTYPE/ENTITY y filtra noticias fuera de la ventana de 72 horas o futuras', () => {
    const ahora = new Date('2026-12-10T12:00:00Z');
    expect(() => extraerNoticias('<!DOCTYPE foo><rss></rss>', fuenteBase, ahora)).toThrow('prohibidas');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
      <rss version="2.0"><channel><title>Prueba</title>
        <item>
          <title>Nueva vulnerabilidad crítica CVE en servidores web</title>
          <link>https://ejemplo.org/cve-1?utm_medium=rss</link>
          <description>Actualiza tus servidores de inmediato.</description>
          <pubDate>Thu, 10 Dec 2026 10:00:00 GMT</pubDate>
        </item>
        <item>
          <title>Nota demasiado vieja</title>
          <link>https://ejemplo.org/vieja</link>
          <description>Fuera de ventana.</description>
          <pubDate>Mon, 01 Dec 2026 10:00:00 GMT</pubDate>
        </item>
        <item>
          <title>Nota con fecha futura</title>
          <link>https://ejemplo.org/futura</link>
          <description>Aún no ocurre.</description>
          <pubDate>Fri, 18 Dec 2026 10:00:00 GMT</pubDate>
        </item>
      </channel></rss>`;

    const extraidas = extraerNoticias(xml, fuenteBase, ahora);
    expect(extraidas).toHaveLength(1);
    expect(extraidas[0].categoria).toBe('ciberseguridad');
    expect(extraidas[0].url).toBe('https://ejemplo.org/cve-1');
  });

  it('detecta coincidencias, ordena por relevancia/fecha y agrupa fuentes duplicadas', () => {
    const a: Entrada = {
      titulo: 'Lanzamiento oficial de nueva versión estable de Astro',
      descripcion: 'Resumen A',
      url: 'https://fuente-a.org/astro',
      categoria: 'tecnologia',
      fuente: 'Fuente A',
      fecha: '2026-12-10T10:00:00.000Z',
      tambien_en: [],
      relevancia: 20,
    };
    const b: Entrada = {
      ...a,
      url: 'https://fuente-b.org/astro',
      fuente: 'Fuente B',
      relevancia: 10,
    };
    expect(coinciden(a, b)).toBe(true);
    expect([b, a].sort(ordenar)[0].fuente).toBe('Fuente A');

    const agrupadas = agrupar([a, b], []);
    expect(agrupadas).toHaveLength(1);
    expect(agrupadas[0].tambien_en).toEqual([{ fuente: 'Fuente B', url: 'https://fuente-b.org/astro' }]);
    expect(agrupar([], [])).toEqual([]);
  });
});
