// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Mientras no haya dominio propio, el sitio vive en GitHub Pages bajo /signalpath-web.
// Con dominio propio: cambiar `site` y quitar `base`.
export default defineConfig({
  site: 'https://andres-ramos-o.github.io',
  base: '/signalpath-web',
  // aplicaciones.html en lugar de aplicaciones/, para no romper enlaces ya compartidos
  build: { format: 'file' },
  integrations: [sitemap()],
});
