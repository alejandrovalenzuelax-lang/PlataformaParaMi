import { expect, test } from 'vitest';
import { loteReciente } from './lote-noticias';
import type { Noticia } from './noticias';

function nota(url: string, fecha: string, relevancia = 1): Noticia {
  return { titulo: url, fuente: 'Fuente', fecha, categoria: 'ia', resumen: 'Resumen', url, tambien_en: [], relevancia };
}

test('quita duplicados, deja solo la última semana y ordena de la más nueva a la más vieja', () => {
  const lote = loteReciente([
    nota('https://a.example/1', '2026-12-03T10:00:00Z'),
    nota('https://a.example/2', '2026-12-09T10:00:00Z'),
    nota('https://a.example/2', '2026-12-08T10:00:00Z'),
    nota('https://a.example/3', '2026-11-20T10:00:00Z'),
  ]);
  expect(lote.map(({ url }) => url)).toEqual(['https://a.example/2', 'https://a.example/1']);
});

test('respeta el máximo y a igual fecha prefiere la más relevante', () => {
  const notas = [
    nota('https://a.example/baja', '2026-12-09T10:00:00Z', 1),
    nota('https://a.example/alta', '2026-12-09T10:00:00Z', 5),
    nota('https://a.example/vieja', '2026-12-08T10:00:00Z', 9),
  ];
  expect(loteReciente(notas, 7, 2).map(({ url }) => url)).toEqual(['https://a.example/alta', 'https://a.example/baja']);
  expect(loteReciente([])).toEqual([]);
});
