import { z } from 'astro/zod';

const texto = z.string().trim().min(1);
const url = z.url({ protocol: /^https?$/ });

export const materia = z.enum([
  'FA05', 'FO18', 'FO19', 'FP25', 'FP26', 'FP27',
  'FA06', 'FP28', 'FP29', 'FP30', 'FP31', 'FP32',
  'FA07', 'FI39', 'FO20', 'FP33', 'FP34', 'FP35',
  'FA08', 'FI40', 'FI41', 'FO21', 'FP36', 'FP37',
  'FA09', 'FI42', 'FI43', 'FI44', 'FI45', 'FP38',
]);
export const camino = z.enum(['fundamentos', 'fullstack', 'ml', 'seguridad']);

const leccion = z.object({
  titulo: texto,
  orden: z.number().int().positive(),
  duracion_min: z.number().int().positive(),
  nivel: z.enum(['basico', 'intermedio']),
  estado: z.enum(['borrador', 'revisada']),
  objetivos: z.array(texto).min(2).max(4),
  fuentes: z.array(z.object({ titulo: texto, autor: texto, url })).min(1),
});

export const leccionMateria = leccion.extend({ materia }).strict();
export const leccionRuta = leccion.extend({ ruta: camino }).strict();

export const indiceMateria = z.strictObject({
  titulo: texto,
  materia,
  temario: z.array(texto),
});

export const recurso = z.strictObject({
  id: texto,
  titulo: texto,
  proveedor: texto,
  tipo: z.enum(['curso', 'modulo', 'beca']).optional(),
  tema: texto,
  materia: materia.optional(),
  camino: camino.optional(),
  gratis: z.boolean(),
  certificado: z.enum(['gratis', 'de pago', 'sin certificado']),
  duracion: texto,
  idioma: texto,
  fecha_limite: z.iso.date().optional(),
  url,
  comprobado_el: z.iso.date(),
});

export const noticia = z.strictObject({
  titulo: texto,
  fuente: texto,
  fecha: z.iso.datetime({ offset: true }),
  categoria: z.enum(['ia', 'tecnologia', 'ciberseguridad', 'cursos', 'mexico-latam', 'mexico-mundo']),
  resumen: texto,
  url,
  tambien_en: z.array(z.object({ fuente: texto, url })),
  relevancia: z.number().nonnegative(),
  // Imagen que publica la propia fuente (G-45). Se muestra enlazada a su origen; no se descarga.
  imagen: z.strictObject({
    url: z.url({ protocol: /^https$/ }),
    alt: texto,
    credito: texto,
  }).optional(),
});

export const terminoGlosario = z.strictObject({
  id: texto,
  termino: texto,
  definicion: texto,
  materia: materia.optional(),
  camino: camino.optional(),
  leccion: texto.startsWith('/'),
}).refine((valor) => Boolean(valor.materia || valor.camino), {
  message: 'Cada término del glosario debe pertenecer a una materia o a un camino.',
});
