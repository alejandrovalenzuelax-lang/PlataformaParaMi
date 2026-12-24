import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import tailwind from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import busqueda from './scripts/busqueda/integracion.mjs';
import sinConexion from './scripts/pwa/integracion.mjs';

// La política de scripts y estilos la arma Astro con hashes en un <meta> por página
// (las islas inyectan <script> y <style> en línea). Lo que un <meta> no puede expresar
// (frame-ancestors) vive en public/_headers. Ver docs/ARQUITECTURA.md §7.
// img-src se amplía a `https:` solo en /noticias (Astro.csp.insertDirective en
// src/pages/noticias.astro) para mostrar la imagen de cada nota desde su fuente (G-45).
export const directivasCsp = [
  "default-src 'self'",
  "img-src 'self'",
  "font-src 'self'",
  "connect-src 'self'",
  "media-src 'self'",
  "frame-src 'self' https://www.youtube-nocookie.com",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
];

export default defineConfig({
  integrations: [mdx(), react(), busqueda(), sinConexion()],
  build: { inlineStylesheets: 'never' },
  // Shiki pinta con atributos style="", que la CSP bloquea; Prism usa clases.
  markdown: { syntaxHighlight: 'prism' },
  security: { csp: { directives: directivasCsp } },
  vite: { plugins: [tailwind()], build: { assetsInlineLimit: 0 } },
});
