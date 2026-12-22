import type { APIRoute } from 'astro';
import { INDEXAR } from '../config';

// Se genera al compilar para que siga correcto si cambia el dominio.
export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  const mapa = new URL(`${base}sitemap-index.xml`, site).href;
  // Sin indexar no se bloquea el rastreo: los buscadores deben poder leer el noindex de cada página.
  const cuerpo = INDEXAR ? `User-agent: *\nAllow: /\n\nSitemap: ${mapa}\n` : 'User-agent: *\nAllow: /\n';
  return new Response(cuerpo, { headers: { 'Content-Type': 'text/plain' } });
};
