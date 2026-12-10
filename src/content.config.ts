import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { indiceMateria, leccionMateria, leccionRuta, noticia, recurso, terminoGlosario } from './lib/esquemas';

const materias = defineCollection({
  loader: glob({ base: './src/content/materias', pattern: '*/*.mdx' }),
  schema: z.union([leccionMateria, indiceMateria]),
});

const ruta = defineCollection({
  loader: glob({ base: './src/content/ruta', pattern: '*/*.mdx' }),
  schema: leccionRuta,
});

const recursos = defineCollection({
  loader: file('./src/content/recursos.json'),
  schema: recurso,
});

const noticias = defineCollection({
  loader: glob({ base: './src/content/noticias', pattern: '*.json' }),
  schema: z.object({ noticias: z.array(noticia) }),
});

const glosario = defineCollection({
  loader: file('./src/content/glosario.json'),
  schema: terminoGlosario,
});

export const collections = { materias, ruta, recursos, noticias, glosario };
