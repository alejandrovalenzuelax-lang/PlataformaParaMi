import { expect, it, vi } from 'vitest';
import { clasificarFechasRecursos, comprobarEnlaceRecurso, enlacesCaidos, informeEnlacesExternos, informeMantenimientoRecursos } from './mantenimiento-recursos';

const ahora = new Date('2026-12-01T02:00:00Z');
const base = { id: 'curso', titulo: 'Curso [intro]', url: 'https://example.com/curso' };

it('usa el día de México y respeta los límites de vencimiento y 90 días', () => {
  const vencido = { ...base, fecha_limite: '2026-11-29', comprobado_el: '2026-08-31' };
  const vigente = { ...base, fecha_limite: '2026-11-30', comprobado_el: '2026-09-01' };
  const sinCierre = { ...base, comprobado_el: '2026-11-26' };
  expect(clasificarFechasRecursos([vencido, vigente, sinCierre], ahora)).toEqual({
    vencidos: [vencido],
    porComprobar: [vencido],
  });
});

it('reporta los hallazgos de fechas y enlaces con el ID del catálogo', () => {
  const recurso = { ...base, fecha_limite: '2026-11-29', comprobado_el: '2026-11-28' };
  const informe = informeMantenimientoRecursos([recurso], new Map([[base.url, 'HTTP 404']]), '2026-11-30', ahora);
  expect(informe).toContain('Vencidos (1)');
  expect(informe).toContain('Sin comprobar en más de 90 días (0)');
  expect(informe).toContain('HTTP 404');
  expect(informe).toContain('Curso \\[intro\\] (curso)');
});

it('distingue una respuesta válida, un estado HTTP y un error de transporte', async () => {
  const consulta = vi.fn<typeof fetch>()
    .mockResolvedValueOnce(new Response('página', { status: 200 }))
    .mockResolvedValueOnce(new Response(null, { status: 404 }))
    .mockRejectedValueOnce(new TypeError('fallo de red'))
    .mockRejectedValueOnce(new DOMException('tiempo agotado', 'TimeoutError'));
  await expect(comprobarEnlaceRecurso(base.url, consulta)).resolves.toBeUndefined();
  await expect(comprobarEnlaceRecurso(base.url, consulta)).resolves.toBe('HTTP 404');
  await expect(comprobarEnlaceRecurso(base.url, consulta)).resolves.toBe('Sin respuesta');
  await expect(comprobarEnlaceRecurso(base.url, consulta)).resolves.toBe('Tiempo de espera agotado');
  expect(consulta).toHaveBeenCalledWith(base.url, {
    headers: { 'user-agent': 'Mozilla/5.0' },
    signal: expect.any(AbortSignal),
  });
});

it('agrupa por URL los enlaces externos caídos y omite los internos', () => {
  const fallo = (url: string, text: string) => ({ url, status: { text } });
  const caidos = enlacesCaidos({
    total: 4,
    error_map: {
      '/home/runner/work/dist/ruta/seguridad/01/index.html': [
        fallo('https://caido.example/', 'Connection failed'),
        fallo('file:///dist/no-existe', 'Cannot find file'),
      ],
      'docs/RUTA.md': [fallo('https://caido.example/', 'Connection failed')],
    },
    timeout_map: { 'dist/materias/fp26/01/index.html': [fallo('https://lento.example/a', 'Timeout')] },
  });
  expect(caidos).toEqual([
    { url: 'https://caido.example/', motivo: 'Connection failed', paginas: ['/ruta/seguridad/01/', 'docs/RUTA.md'] },
    { url: 'https://lento.example/a', motivo: 'Timeout', paginas: ['/materias/fp26/01/'] },
  ]);
  expect(informeEnlacesExternos(caidos)).toContain('documentos (2)');
  expect(informeEnlacesExternos(caidos, 1)).toContain('Y 1 enlaces más.');
});

it('no confunde una revisión fallida con una sin hallazgos', () => {
  expect(informeEnlacesExternos([])).toContain('Sin hallazgos.');
  expect(informeEnlacesExternos(undefined)).toContain('No se pudieron revisar');
  expect(() => enlacesCaidos('texto')).toThrow();
});
