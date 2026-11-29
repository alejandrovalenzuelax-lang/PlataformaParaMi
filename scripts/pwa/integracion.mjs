import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateSW } from 'workbox-build';

export default function sinConexion() {
  return {
    name: 'sin-conexion',
    hooks: {
      'astro:config:setup': ({ injectScript }) => {
        injectScript('page', "import '/src/scripts/sin-conexion.ts';");
      },
      'astro:build:done': async ({ dir, logger }) => {
        const destino = fileURLToPath(dir);
        const { count, warnings } = await generateSW({
          swDest: join(destino, 'servicio.js'),
          globDirectory: destino,
          globPatterns: ['index.html', 'sin-conexion/index.html', 'app.webmanifest', 'iconos/*.png', '_astro/Base.*.css', '_astro/page.*.js'],
          skipWaiting: true,
          clientsClaim: true,
          cleanupOutdatedCaches: true,
          inlineWorkboxRuntime: true,
          runtimeCaching: [
            {
              urlPattern: ({ sameOrigin, url }) => sameOrigin
                && /^\/(materias|ruta)\/[^/]+\/[^/]+\/?$/.test(url.pathname),
              handler: 'NetworkFirst',
              options: {
                cacheName: 'estudio-lecciones',
                networkTimeoutSeconds: 5,
                cacheableResponse: { statuses: [200] },
                expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 },
                precacheFallback: { fallbackURL: '/sin-conexion/index.html' },
              },
            },
            {
              urlPattern: ({ sameOrigin, url }) => sameOrigin
                && (url.pathname.startsWith('/_astro/') || url.pathname.startsWith('/imagenes/')),
              handler: 'CacheFirst',
              options: {
                cacheName: 'estudio-recursos',
                cacheableResponse: { statuses: [200] },
                expiration: { maxEntries: 180, maxAgeSeconds: 60 * 60 * 24 * 30 },
              },
            },
            {
              urlPattern: ({ sameOrigin, request }) => sameOrigin && request.mode === 'navigate',
              handler: 'NetworkOnly',
              options: { precacheFallback: { fallbackURL: '/sin-conexion/index.html' } },
            },
          ],
        });
        for (const aviso of warnings) logger.warn(aviso);
        logger.info(`Service worker generado con ${count} recursos iniciales.`);
      },
    },
  };
}
