// Servidor estático mínimo para las pruebas: sirve dist/ bajo /signalpath-web/, como GitHub Pages.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const BASE = '/signalpath-web/';
const RAIZ = new URL('../dist/', import.meta.url).pathname;
const TIPOS = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.xml': 'application/xml',
  '.png': 'image/png',
  '.txt': 'text/plain',
};

createServer(async (req, res) => {
  const url = decodeURIComponent((req.url ?? '/').split('?')[0]);
  if (!url.startsWith(BASE)) return res.writeHead(404).end();
  let ruta = normalize(url.slice(BASE.length));
  if (ruta === '.' || ruta.endsWith('/')) ruta = join(ruta, 'index.html');
  try {
    const datos = await readFile(join(RAIZ, ruta));
    res.writeHead(200, { 'content-type': TIPOS[extname(ruta)] ?? 'application/octet-stream' }).end(datos);
  } catch {
    const p404 = await readFile(join(RAIZ, '404.html')).catch(() => '');
    res.writeHead(404, { 'content-type': 'text/html; charset=utf-8' }).end(p404);
  }
}).listen(Number(process.env.PORT ?? 4321));
