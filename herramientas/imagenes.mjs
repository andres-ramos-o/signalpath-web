// Genera las imágenes para compartir (Open Graph, 1200x630) y los íconos PNG en public/.
// Uso: node herramientas/imagenes.mjs   (necesita Playwright con Chromium)
import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

const raiz = fileURLToPath(new URL('..', import.meta.url));
// las fuentes van incrustadas (data:) porque la página se arma con setContent
const fuente = (pkg, w) =>
  `data:font/woff2;base64,${readFileSync(`${raiz}node_modules/@fontsource/${pkg}/files/${pkg}-latin-${w}-normal.woff2`).toString('base64')}`;
const S = 'M44 16 C44 8 20 6 20 18 C20 30 44 28 44 42 C44 56 20 54 20 46';

const base = (cuerpo) => `<!doctype html><html><head><style>
@font-face{font-family:SG;src:url(${fuente('space-grotesk', 600)})}
@font-face{font-family:IN;src:url(${fuente('inter', 500)})}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#0A1A38;color:#fff;font-family:IN;position:relative;overflow:hidden}
.marca{position:absolute;left:72px;top:64px;display:flex;align-items:center;gap:16px;font:600 34px SG;letter-spacing:-.03em}
.marca svg{width:52px;height:52px}
.marca small{display:block;font:500 17px IN;color:#ADC7E9;letter-spacing:0;margin-top:2px}
h1{position:absolute;left:72px;top:210px;width:700px;font:600 82px/0.98 SG;letter-spacing:-.04em}
h1 em{font-style:normal;color:#FFC20D}
.pie{position:absolute;left:72px;bottom:60px;font-size:24px;color:#ADC7E9}
.ese{position:absolute;right:40px;top:50%;transform:translateY(-50%);width:430px;height:430px}
.barra{position:absolute;left:0;bottom:0;height:10px;width:100%;background:#FFC20D}
</style></head><body>
<div class="marca"><svg viewBox="0 0 64 64"><path d="${S}" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round"/><circle cx="44" cy="16" r="4.5" fill="#0A1A38" stroke="#fff" stroke-width="3"/><circle cx="20" cy="46" r="7" fill="#FFC20D"/></svg><div>Signalpath<small>De la idea a la solución</small></div></div>
${cuerpo}
<svg class="ese" viewBox="0 0 64 64"><path d="${S}" fill="none" stroke="#ADC7E9" stroke-width="1.2" stroke-linecap="round" stroke-dasharray=".1 2.6"/><path d="${S}" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" pathLength="1" stroke-dasharray=".72 1"/><circle cx="44" cy="16" r="2.4" fill="#0A1A38" stroke="#fff" stroke-width="1.3"/><circle cx="20" cy="46" r="3.6" fill="#FFC20D"/></svg>
<div class="barra"></div></body></html>`;

const og = {
  'og/web.png': base(
    '<h1>Sitios web que llenan tu <em>agenda.</em></h1><p class="pie">Estudio de software en Ecatepec · Sitios, agendas en línea y aplicativos</p>',
  ),
  'og/aplicaciones.png': base(
    '<h1>Aplicaciones a <em>medida.</em></h1><p class="pie">Sistemas que reemplazan el Excel, portales y tableros · Signalpath</p>',
  ),
};
const icono = (
  tam,
  radio,
) => `<!doctype html><html><body style="margin:0;width:${tam}px;height:${tam}px;background:transparent">
<svg viewBox="0 0 64 64" width="${tam}" height="${tam}"><rect width="64" height="64" rx="${radio}" fill="#0A1A38"/><path d="${S}" fill="none" stroke="#fff" stroke-width="8.5" stroke-linecap="round"/><circle cx="20" cy="46" r="9" fill="#FFC20D"/></svg></body></html>`;

const b = await chromium.launch();
for (const [ruta, html] of Object.entries(og)) {
  const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.setContent(html, { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: `${raiz}public/${ruta}` });
  await p.close();
}
for (const [ruta, tam, radio] of [
  ['apple-touch-icon.png', 180, 0],
  ['icon-192.png', 192, 14],
  ['icon-512.png', 512, 14],
]) {
  const p = await b.newPage({ viewport: { width: tam, height: tam } });
  await p.setContent(icono(tam, radio));
  await p.screenshot({ path: `${raiz}public/${ruta}`, omitBackground: true });
  await p.close();
}
await b.close();
console.log('listo');
