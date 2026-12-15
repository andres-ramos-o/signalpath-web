# Signalpath · sitio web

Sitio de Signalpath (De la idea a la solución): página **Web** (`/`) y página **Aplicaciones** (`/aplicaciones.html`).

## Stack

- [Astro](https://astro.build) + TypeScript: componentes y HTML estático.
- CSS nativo y SVG.
- [GSAP](https://gsap.com) ScrollTrigger: portadas que se quedan fijas mientras corre la animación.
- [Fontsource](https://fontsource.org): Space Grotesk e Inter servidas desde el propio sitio.
- [Playwright](https://playwright.dev): pruebas en computadora y celular.
- GitHub Actions: cada cambio en `main` se compila, se prueba y se publica en GitHub Pages.

## Comandos

```sh
npm ci              # instalar
npm run dev         # servidor local con recarga
npm run build       # revisar tipos y compilar a dist/
npm test            # pruebas (necesita un build previo)
npm run format      # dar formato al código
```

## Estructura

```
src/
  config.ts             número de WhatsApp y enlaces
  layouts/Base.astro    <head>, menú, pie, ruta lateral y botón flotante
  components/           Encabezado, Pie, Ruta, Flotante, Iconos
  pages/                index.astro (Web) y aplicaciones.astro
  scripts/              comportamiento en TypeScript (portadas, carrusel, ruta, WhatsApp)
  lib/capas.ts          dibujo de las capas isométricas
  styles/               shared.css + estilos de cada página
tests/                  pruebas de Playwright
```

Para usar un dominio propio: cambiar `site` y quitar `base` en `astro.config.mjs`.
