import { fileURLToPath } from 'node:url';
import * as pagefind from 'pagefind';
import recursos from '../../src/content/recursos.json' with { type: 'json' };

const rutas = {
  fundamentos: 'Fundamentos',
  fullstack: 'Fullstack',
  ml: 'Machine Learning',
  seguridad: 'Ciberseguridad',
};

function comprobar({ errors }) {
  if (errors?.length) throw new Error(errors.join('\n'));
}

export default function busqueda() {
  return {
    name: 'busqueda',
    hooks: {
      'astro:config:setup': ({ injectScript }) => {
        injectScript('page', "import '/src/scripts/atajo-buscar.ts';");
      },
      'astro:build:done': async ({ dir, logger }) => {
        try {
          const resultado = await pagefind.createIndex({ forceLanguage: 'es' });
          comprobar(resultado);
          const { index } = resultado;
          comprobar(await index.addDirectory({ path: fileURLToPath(dir) }));

          for (const recurso of recursos) {
            const materia = recurso.materia ?? rutas[recurso.camino] ?? 'General';
            comprobar(await index.addCustomRecord({
              url: `/cursos/#recurso-${encodeURIComponent(recurso.id)}`,
              content: `${recurso.titulo} ${recurso.tema} ${recurso.proveedor} ${materia}`,
              language: 'es',
              meta: { title: recurso.titulo, materia, tipo: 'Recurso' },
            }));
          }

          comprobar(await index.writeFiles({ outputPath: fileURLToPath(new URL('pagefind/', dir)) }));
          logger.info(`Índice generado con ${recursos.length} recursos y las lecciones del sitio.`);
        } finally {
          await pagefind.close();
        }
      },
    },
  };
}
